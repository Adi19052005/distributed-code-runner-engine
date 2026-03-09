const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const userRoutes = require("./routes/userRoute");
const { kafka } = require("../kafka-integration/client");

const app = express();
const port = process.env.PORT || 3000;

// In-memory results store
const resultsStore = new Map();

app.use(cors());
app.use(express.json());

/*
---------------------
MongoDB Connection
---------------------
*/
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => {
    console.warn(
      "MongoDB connection failed, running without database:",
      err.message
    );
  });

/*
---------------------
Kafka Consumer Setup
---------------------
*/
const initKafkaConsumer = async () => {

  const consumer = kafka.consumer({
    groupId: "backend-results-consumer"
  });

  await consumer.connect();
  console.log("Backend Kafka Consumer Connected");

  await consumer.subscribe({
    topic: "execution-results",
    fromBeginning: false
  });

  await consumer.run({

    eachMessage: async ({ message }) => {

      try {

        const result = JSON.parse(message.value.toString());

        const submissionId = String(result.submissionId);

        console.log(`\n--- Result Received ---`);
        console.log("Submission:", submissionId);

        const storedResult = {
          status: result.stderr ? "error" : "completed",
          stdout: result.stdout || "",
          stderr: result.stderr || "",
          exitCode: result.exitCode || 0,
          executionTime: result.executionTime || 0,
          completedAt: result.completedAt || new Date().toISOString()
        };

        resultsStore.set(submissionId, storedResult);

        console.log("Stored result:", storedResult);
        console.log("Total stored results:", resultsStore.size);

      } catch (error) {

        console.error("Error processing Kafka message:", error);

      }

    }

  });

};

/*
Start Kafka Consumer
*/
initKafkaConsumer().catch(console.error);

/*
---------------------
Health Check
---------------------
*/
app.get("/", (req, res) => {
  res.send("Distributed Code Runner API is running 🚀");
});

/*
---------------------
Get Execution Result
---------------------
*/
app.get("/api/users/results/:submissionId", (req, res) => {

  const submissionId = String(req.params.submissionId);

  console.log("Fetching result for:", submissionId);

  if (resultsStore.has(submissionId)) {

    const result = resultsStore.get(submissionId);

    return res.json({
      status: "completed",
      result
    });

  }

  return res.json({
    status: "pending"
  });

});

/*
---------------------
Manual Store Function
---------------------
*/
app.storeExecutionResult = (submissionId, result) => {

  const id = String(submissionId);

  resultsStore.set(id, {
    status: result.success ? "completed" : "error",
    stdout: result.stdout || "",
    stderr: result.stderr || "",
    exitCode: result.exitCode || 0,
    executionTime: result.executionTime || 0,
    completedAt: new Date().toISOString(),
  });

};

/*
---------------------
Routes
---------------------
*/
app.use("/api/users", userRoutes);

/*
---------------------
Start Server
---------------------
*/
app.listen(port, () => {

  console.log(`Server running at http://localhost:${port}`);

});