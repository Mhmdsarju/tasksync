import mongoose from "mongoose";

import { config } from "../../config/env.js";
import { logger } from "../logger/logger.js";

mongoose.connection.on("connected", () => {
  logger.info("MongoDB connected successfully");
});

mongoose.connection.on("disconnected", () => {
  logger.warn("MongoDB disconnected");
});

mongoose.connection.on("reconnected", () => {
  logger.info("MongoDB reconnected successfully");
});

mongoose.connection.on("error", (error: Error) => {
  logger.error("MongoDB connection error", {
    errorName: error.name,
  });
});

export const connectMongoDB = async (): Promise<void> => {
  await mongoose.connect(config.mongodbUri, {
    maxPoolSize: 10,
    minPoolSize: 1,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    autoIndex: !config.isProduction,
  });
};

export const disconnectMongoDB = async (): Promise<void> => {
  await mongoose.disconnect();

  logger.info("MongoDB connection closed");
};

export const isMongoDBConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};
