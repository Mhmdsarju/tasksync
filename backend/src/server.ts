import { createServer } from "node:http";

import app from "./app.js";
import { config } from "./config/env.js";
import { socketService } from "./config/container.js";

import { logger } from "./infrastructure/logger/logger.js";

import { connectMongoDB, disconnectMongoDB } from "./infrastructure/database/mongodb.js";

import { connectRedis, disconnectRedis } from "./infrastructure/cache/redis.js";

import { createSocketServer, type SocketServer } from "./infrastructure/socket/socket.server.js";

import { sessionService } from "./modules/sessions/session.module.js";

const server = createServer(app);

const SHUTDOWN_TIMEOUT = 10_000;

let isShuttingDown = false;

let io: SocketServer | null = null;

const initializeSocket = (): void => {
  io = createSocketServer(server, sessionService);

  socketService.initialize(io);
};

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

const closeServer = async (): Promise<void> => {
  if (io) {
    await io.close();

    io = null;

    logger.info("Socket.io and HTTP server closed");

    return;
  }

  if (!server.listening) {
    return;
  }

  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });

  logger.info("HTTP server closed");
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

    io?.disconnectSockets(true);

    server.closeAllConnections();

    process.exit(1);
  }, SHUTDOWN_TIMEOUT);

  forceShutdownTimer.unref();

  try {
    await closeServer();
  } catch (error: unknown) {
    logger.error("Failed to close application server", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });

    exitCode = 1;
  }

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

    initializeSocket();

    await startServer();

    if (isShuttingDown) return;

    logger.info("Application initialized successfully");
  } catch (error: unknown) {
    logger.error("Application startup failed", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });

    await gracefulShutdown("startupFailure", 1);
  }
};

void bootstrap();
