const express = require("express");
const { kafka } = require("./client");

const app = express();
app.use(express.json());

const producer = kafka.producer();

async function startProducer() {
  await producer.connect();
  console.log("Kafka Producer Connected");
}

startProducer();

app.post("/send", async (req, res) => {
  try {

    const { topic, payload } = req.body;

    if (!topic || !payload) {
      return res.status(400).json({
        message: "Topic and payload are required",
      });
    }

    await producer.send({
      topic,
      messages: [
        {
          value: JSON.stringify(payload),
        },
      ],
    });

    res.json({
      message: "Message sent to Kafka successfully",
    });

  } catch (error) {
    console.error("Kafka send error:", error);

    res.status(500).json({
      message: "Failed to send message to Kafka",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Producer service running on port ${PORT}`);
});