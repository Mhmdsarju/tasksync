import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";

import { config } from "../../config/env.js";
import { logger } from "../logger/logger.js";

import { createSocketAuthMiddleware } from "./socket.auth.js";
import { SocketEvents, SocketRooms } from "./socket.events.js";

import type { ISessionService } from "../../modules/sessions/session.service.interface.js";

import type {
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData,
} from "./socket.interface.js";

export type SocketServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

export function createSocketServer(
  httpServer: HttpServer,
  sessionService: ISessionService,
): SocketServer {
  const io = new Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>(
    httpServer,
    {
      cors: {
        origin: config.clientUrl,
        methods: ["GET", "POST"],
        credentials: true,
      },
    },
  );

  io.use(createSocketAuthMiddleware(sessionService));

  io.on(SocketEvents.CONNECTION, (socket) => {
    const { userId, sessionId, expiresAt } = socket.data;

    const remainingTime = expiresAt - Date.now();

    if (remainingTime <= 0) {
      socket.disconnect(true);
      return;
    }

    const expirationTimer = setTimeout(() => {
      socket.disconnect(true);
    }, remainingTime);

    socket.on(SocketEvents.DISCONNECT, (reason) => {
      clearTimeout(expirationTimer);

      logger.debug("Socket disconnected", {
        socketId: socket.id,
        reason,
      });
    });

    socket.join([SocketRooms.USER(userId), SocketRooms.SESSION(sessionId)]);

    logger.debug("Socket connected", {
      socketId: socket.id,
      userId,
    });
  });

  logger.info("Socket.io server initialized");

  return io;
}
