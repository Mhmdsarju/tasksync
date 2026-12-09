import { createServer } from "node:http";

import app from "./app.js";
import { config } from "./config/env.js";

import { logger } from "./infrastructure/logger/logger.js";

import { connectMongoDB, disconnectMongoDB } from "./infrastructure/database/mongodb.js";

import { connectRedis, disconnectRedis } from "./infrastructure/cache/redis.js";

const server = createServer(app);

const SHUTDOWN_TIMEOUT = 10_000;

let isShuttingDown = false;

const startServer = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    const onError = (error: Error): void => {
      reject(error);
    };

    server.once("error", onError);

    server.listen(config.port, () => {
      server.off("error", onError);

      logger.info("HTTP server started successfully", {
        port: config.port,
        environment: config.nodeEnv,
        url: `http://localhost:${config.port}`,
      });

      resolve();
    });
  });
};

const closeServer = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!server.listening) {
      resolve();
      return;
    }

    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      logger.info("HTTP server closed");

      resolve();
    });
  });
};

const gracefulShutdown = async (signal: string, exitCode = 0): Promise<void> => {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  logger.warn("Graceful shutdown initiated", {
    signal,
  });

  const forceShutdownTimer = setTimeout(() => {
    logger.error("Shutdown timeout exceeded. Forcing exit");

    server.closeAllConnections();

    process.exit(1);
  }, SHUTDOWN_TIMEOUT);

  forceShutdownTimer.unref();

  try {
    // Stop accepting requests and finish active requests
    await closeServer();
  } catch {
    logger.error("Failed to close HTTP server");
    exitCode = 1;
  }

  // Close infrastructure connections
  const results = await Promise.allSettled([disconnectRedis(), disconnectMongoDB()]);

  results.forEach((result, index) => {
    if (result.status === "rejected") {
      logger.error("Infrastructure shutdown failed", {
        service: index === 0 ? "Redis" : "MongoDB",
      });

      exitCode = 1;
    }
  });

  clearTimeout(forceShutdownTimer);

  logger.info("Application shutdown completed", {
    exitCode,
  });

  process.exit(exitCode);
};

const registerProcessHandlers = (): void => {
  process.on("SIGINT", () => {
    void gracefulShutdown("SIGINT");
  });

  process.on("SIGTERM", () => {
    void gracefulShutdown("SIGTERM");
  });

  process.on("uncaughtException", (error: Error) => {
    logger.error("Uncaught exception", {
      errorName: error.name,
    });

    void gracefulShutdown("uncaughtException", 1);
  });

  process.on("unhandledRejection", (reason: unknown) => {
    logger.error("Unhandled promise rejection", {
      errorName: reason instanceof Error ? reason.name : "UnknownError",
    });

    void gracefulShutdown("unhandledRejection", 1);
  });

  server.on("error", (error: Error) => {
    logger.error("HTTP server error", {
      errorName: error.name,
    });

    void gracefulShutdown("serverError", 1);
  });
};

const bootstrap = async (): Promise<void> => {
  registerProcessHandlers();

  try {
    logger.info("Initializing TaskSync backend", {
      environment: config.nodeEnv,
    });

    await connectMongoDB();

    if (isShuttingDown) return;

    await connectRedis();

    if (isShuttingDown) return;

    await startServer();

    logger.info("Application initialized successfully");
  } catch (error: unknown) {
    logger.error("Application startup failed", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });

    await gracefulShutdown("startupFailure", 1);
  }
};

void bootstrap();
