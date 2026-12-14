import { createClient } from "redis";

import { config } from "../../config/env.js";
import { logger } from "../logger/logger.js";

export const redisClient = createClient({
  url: config.redisUrl,

  socket: {
    connectTimeout: 10000,

    reconnectStrategy: (retries) => {
      if (retries >= 5) {
        return new Error("Redis reconnection limit exceeded");
      }

      return Math.min(100 * 2 ** retries, 3000);
    },
  },

  disableOfflineQueue: true,
});

redisClient.on("connect", () => {
  logger.info("Redis connection established");
});

redisClient.on("ready", () => {
  logger.info("Redis client ready");
});

redisClient.on("reconnecting", () => {
  logger.warn("Redis reconnecting");
});

redisClient.on("error", (error: Error) => {
  logger.error("Redis connection error", {
    errorName: error.name,
    errorMessage: error.message,
  });
});

redisClient.on("end", () => {
  logger.info("Redis connection closed");
});

export const connectRedis = async (): Promise<void> => {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
};

export const disconnectRedis = async (): Promise<void> => {
  if (redisClient.isOpen) {
    await redisClient.close();
  }
};

export const isRedisConnected = (): boolean => {
  return redisClient.isReady;
};