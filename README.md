# Distributed Code Runner Engine

A **scalable distributed code execution system** designed to safely run user-submitted code in isolated environments using **Docker containers**, **Kafka-based event streaming**, and **horizontal worker scaling**.

This system replicates the architecture used by **modern online judges and cloud-based code execution platforms**.

---

# 🏗 System Design

# 🏗 System Design

<p align="center">
  <img src="https://drive.google.com/uc?export=view&id=1zFCvdPz7AeUinSFqlDSfx3poMt0wq54J" width="1000"/>
</p>

The architecture demonstrates how code submissions travel through a **distributed event-driven pipeline** before being executed in **secure Docker sandboxes**.

---

# 🚀 Overview

The **Distributed Code Runner Engine** processes code submissions using a distributed microservice pipeline.

### Flow Summary

1. User writes and submits code from the frontend.
2. API server receives the request.
3. Submission event is produced to **Kafka**.
4. Worker nodes consume the job.
5. Code executes inside **Docker containers**.
6. Execution results are returned via **WebSockets**.

This design ensures:

* High scalability
* Fault tolerance
* Secure sandboxed execution
* Real-time output streaming

---

# 🧩 Core Components

## 1️⃣ Frontend

* Built using **React + Monaco Editor**
* Allows users to:

  * Write code
  * Select language
  * Execute programs
* Communicates using **REST API + WebSocket**

---

## 2️⃣ Ingestion Layer (Producer)

Handles incoming execution requests.

Components:

* Load Balancer (ELB)
* Node.js API Server

Responsibilities:

* Accept user submissions
* Store metadata in **MongoDB**
* Produce events to **Kafka**

---

## 3️⃣ Event Stream (Kafka)

Kafka acts as the **central message broker**.

Responsibilities:

* Decouple API server and workers
* Provide high throughput job distribution
* Ensure fault tolerance

Example topics:

```
code-submissions
execution-results
```

---

## 4️⃣ Distributed Worker Fleet

Workers consume execution jobs from Kafka.

Each worker:

1. Reads job from Kafka
2. Creates temporary execution environment
3. Runs code in Docker container
4. Captures execution result
5. Sends output back

Workers can be **horizontally scaled**.

---

## 5️⃣ Secure Sandbox (Docker Isolation)

Each code execution runs inside an **ephemeral Docker container**.

Supported runtimes:

* Python
* Java
* C++

Security features:

* CPU limits
* Memory limits
* Execution timeout
* No host system access

Execution lifecycle:

```
Create Container
Run Code
Capture Output
Destroy Container
```

---

## 6️⃣ WebSocket Result Streaming

Execution results are streamed back using **WebSocket.io**.

Benefits:

* Real-time output
* Live execution status
* Low latency updates

---

# ⚙️ Tech Stack

### Backend

* Node.js
* Express.js
* Kafka
* Docker
* MongoDB
* WebSocket.io

### Frontend

* React
* Monaco Editor
* TypeScript

### Infrastructure

* Docker
* Kafka Event Streaming
* Horizontally Scalable Worker Nodes

---

# 📂 Project Structure

```
distributed-code-runner-engine
│
├── backend
│   ├── producer
│   ├── consumer
│   ├── docker-executor
│   └── websocket
│
├── frontend
│   ├── components
│   ├── editor
│   └── ui
│
├── docker
│   ├── python
│   ├── cpp
│   └── java
│
└── README.md
```

---

# 🔄 Execution Flow

1️⃣ User submits code

```
Frontend → API Server
```

2️⃣ Store submission

```
API → MongoDB
```

3️⃣ Produce event

```
API → Kafka
```

4️⃣ Worker consumes job

```
Kafka → Worker
```

5️⃣ Execute code

```
Worker → Docker Container
```

6️⃣ Capture result

```
stdout / stderr / exit code
```

7️⃣ Stream output

```
Worker → WebSocket → Frontend
```

---

# 🛡 Security Features

* Docker sandbox execution
* CPU and memory limits
* Execution timeouts
* Temporary filesystem
* No persistent containers

---

# 📈 Scalability

The architecture supports:

* Horizontal scaling of worker nodes
* Distributed event-driven execution
* Fault-tolerant job processing

Future improvements:

* Kubernetes orchestration
* Multi-language support
* Distributed caching
* Code judge system (testcases)

---

# 🧪 Running the Project

## Clone Repository

```bash
git clone https://github.com/Adi19052005/distributed-code-runner-engine.git

cd distributed-code-runner-engine
```

---

## Start Kafka

```bash
docker run -d --name zookeeper -p 2181:2181 zookeeper

docker run -d --name kafka \
-p 9092:9092 \
-e KAFKA_ZOOKEEPER_CONNECT=zookeeper:2181 \
-e KAFKA_ADVERTISED_LISTENERS=PLAINTEXT://localhost:9092 \
-e KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1 \
confluentinc/cp-kafka:7.4.0
```

---

## Start Backend

```
cd backend
npm install
node server.js
```

---

## Start Worker

```
node consumer.js
```

---

## Start Frontend

```
cd frontend
npm install
npm run dev
```

---

# 👨‍💻 Author

**Aditya Solunke**

BTech CSE (AI)
Vishwakarma Institute of Technology, Pune

* Full Stack Developer
* AI Engineer
* Distributed Systems Enthusiast

GitHub:
https://github.com/Adi19052005

---

⭐ If you like this project, consider giving it a star!
