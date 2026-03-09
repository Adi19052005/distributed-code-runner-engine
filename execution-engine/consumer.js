
const { kafka } = require("./client");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");
const express = require("express");

const app = express();
app.use(express.json());

const resultsStore = new Map();

/*
------------------------
CODE EXECUTION FUNCTION
------------------------
*/

async function runCode(language, code, timeout = 5000) {

  const startTime = Date.now();

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "runner-"));
  const dockerPath = tempDir.replace(/\\/g, "/");

  const limits = [
    "--memory=128m",
    "--cpus=0.5",
    "--pids-limit=128",
    "--network", "none",
    "--read-only",
    "--tmpfs", "/tmp",
    "--security-opt", "no-new-privileges"
  ];

  let args = ["run", "--rm", ...limits, "-v", `${dockerPath}:/code`];

  try {

    if (language === "python") {

      fs.writeFileSync(path.join(tempDir, "script.py"), code);

      args.push(
        "python:3.10-slim",
        "python",
        "/code/script.py"
      );

    }

    else if (language === "cpp") {

      fs.writeFileSync(path.join(tempDir, "main.cpp"), code);

      args.push(
        "gcc:13",
        "sh",
        "-c",
        "g++ /code/main.cpp -O2 -std=c++17 -o /code/a.out && chmod +x /code/a.out && /code/a.out"
      );

    }

    else if (language === "java") {

      fs.writeFileSync(path.join(tempDir, "Main.java"), code);

      args.push(
        "eclipse-temurin:17-jdk-jammy",
        "sh",
        "-c",
        "javac /code/Main.java && java -cp /code Main"
      );

    }

    else {
      throw new Error("Unsupported language");
    }

    return new Promise((resolve) => {

      const proc = spawn("docker", args);

      let stdout = "";
      let stderr = "";

      const timer = setTimeout(() => {
        proc.kill("SIGKILL");
        stderr += "\nExecution timed out";
      }, timeout);

      proc.stdout.on("data", (data) => {
        stdout += data.toString();
      });

      proc.stderr.on("data", (data) => {
        stderr += data.toString();
      });

      proc.on("close", (code) => {

        clearTimeout(timer);

        fs.rmSync(tempDir, { recursive: true, force: true });

        const executionTime = Date.now() - startTime;

        resolve({
          stdout,
          stderr,
          exitCode: code ?? 0,
          executionTime
        });

      });

    });

  }

  catch (err) {

    fs.rmSync(tempDir, { recursive: true, force: true });

    return {
      stdout: "",
      stderr: err.message,
      exitCode: 1,
      executionTime: 0
    };

  }

}

/*
------------------------
KAFKA WORKER
------------------------
*/

async function init() {

  const consumer = kafka.consumer({ groupId: "execution-workers" });
  const producer = kafka.producer();

  await consumer.connect();
  await producer.connect();

  console.log("Execution Worker Connected");

  await consumer.subscribe({
    topic: "code-submissions",
    fromBeginning: false
  });

  await consumer.run({

    eachMessage: async ({ message }) => {

      try {

        const payload = JSON.parse(message.value.toString());

        if (!payload || !payload.submissionId || !payload.language || !payload.code) {
          console.error("Invalid submission payload:", payload);
          return;
        }

        const submissionId = String(payload.submissionId);

        console.log("\n--- Execution Request ---");
        console.log("Submission:", submissionId);
        console.log("Language:", payload.language);

        const result = await runCode(payload.language, payload.code);

        console.log("\n--- Execution Output ---");
        console.log("STDOUT:", result.stdout || "(empty)");
        console.log("STDERR:", result.stderr || "(empty)");

        const response = {
          submissionId,
          stdout: result.stdout || "",
          stderr: result.stderr || "",
          exitCode: result.exitCode || 0,
          executionTime: result.executionTime || 0,
          completedAt: new Date().toISOString()
        };

        resultsStore.set(submissionId, response);

        console.log("Worker sending result:", submissionId);

        await producer.send({
          topic: "execution-results",
          messages: [
            { value: JSON.stringify(response) }
          ]
        });

        console.log("--- Execution Completed ---\n");

      }

      catch (err) {

        console.error("Worker error processing message:", err);

      }

    }

  });

}

/*
-----------------------
API ROUTES (OPTIONAL)
-----------------------
*/

app.get("/result/:id", (req, res) => {

  const id = String(req.params.id);

  if (!resultsStore.has(id)) {
    return res.json({
      status: "pending",
      message: "Execution not completed yet"
    });
  }

  res.json({
    status: "completed",
    result: resultsStore.get(id)
  });

});

/*
-----------------------
START SERVER
-----------------------
*/

app.listen(5001, () => {
  console.log("Execution API running on port 5001");
});

init().catch(console.error);

