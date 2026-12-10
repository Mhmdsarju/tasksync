import type { Socket } from "socket.io";

import type {
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData,
} from "./socket.interface.js";

import type { ISessionService } from "../../modules/sessions/session.service.interface.js";

import { verifyAccessToken } from "../security/jwt.js";
import { AppError } from "../../shared/errors/app-error.js";
import { ErrorCode } from "../../shared/errors/error-codes.js";
import { ErrorMessages } from "../../shared/constants/error-messages.js";

type AuthenticatedSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

type SocketNext = (error?: Error) => void;

export function createSocketAuthMiddleware(sessionService: ISessionService) {
  return async (socket: AuthenticatedSocket, next: SocketNext): Promise<void> => {
    try {
      const token: unknown = socket.handshake.auth.token;

      if (typeof token !== "string" || !token.trim()) {
        return next(
          createSocketError(ErrorMessages.ACCESS_TOKEN_NOT_FOUND, ErrorCode.ACCESS_TOKEN_MISSING),
        );
      }

      const payload = verifyAccessToken(token);

      const isSessionValid = await sessionService.validateSession(
        payload.sessionId,
        payload.userId,
      );

      if (!isSessionValid) {
        return next(createSocketError(ErrorMessages.SESSION_EXPIRED, ErrorCode.SESSION_EXPIRED));
      }

      socket.data.userId = payload.userId;
      socket.data.sessionId = payload.sessionId;
      socket.data.expiresAt = payload.exp * 1000;

      next();
    } catch (error) {
      if (error instanceof AppError) {
        return next(createSocketError(error.message, error.code));
      }

      next(createSocketError("Socket authentication failed", ErrorCode.SERVICE_UNAVAILABLE));
    }
  };
}

function createSocketError(message: string, code: ErrorCode) {
  return Object.assign(new Error(message), {
    data: { code },
  });
}
