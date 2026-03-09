# Use lightweight Node image
FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application source
COPY . .

# Environment
ENV NODE_ENV=production

# Kafka usually runs on 9092
ENV KAFKA_BROKER=kafka:9092

# Expose port if producer has API
EXPOSE 3000

# Start producer service
CMD ["node", "producer.js"]