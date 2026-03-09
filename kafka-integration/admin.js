const { kafka } = require("./client");
const yargs = require("yargs/yargs");
const { hideBin } = require("yargs/helpers");

const argv = yargs(hideBin(process.argv))
  .option("topic", {
    alias: "t",
    describe: "Kafka topic name",
    type: "string",
    demandOption: true,
  })
  .help()
  .argv;

async function init() {
  const admin = kafka.admin();

  try {
    await admin.connect();
    console.log("Admin connected");

    await admin.createTopics({
      topics: [
        {
          topic: argv.topic,
          numPartitions: 2,
          replicationFactor: 1,
        },
      ],
    });

    console.log(`Topic "${argv.topic}" created successfully`);
  } catch (error) {
    console.error("Error creating topic:", error);
  } finally {
    await admin.disconnect();
  }
}

init();