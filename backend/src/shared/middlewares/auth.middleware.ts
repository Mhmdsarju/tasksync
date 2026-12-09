import type { RequestHandler } from "express";

import type { ISessionService } from "../../modules/sessions/session.service.interface.js";

import { verifyAccessToken } from "../../infrastructure/security/jwt.js";

import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { ErrorMessages } from "../constants/error-messages.js";
import { HttpStatusCode } from "../constants/http-status.js";

export function createAuthMiddleware(sessionService: ISessionService): RequestHandler {
  return async (req, _res, next): Promise<void> => {
    const authorization = req.headers.authorization;

    const match = authorization?.match(/^Bearer\s+(\S+)$/i);

    const accessToken = match?.[1];

    if (!accessToken) {
      throw new AppError(
        ErrorMessages.ACCESS_TOKEN_NOT_FOUND,
        HttpStatusCode.UNAUTHORIZED,
        ErrorCode.ACCESS_TOKEN_MISSING,
      );
    }

    const payload = verifyAccessToken(accessToken);

    let isSessionValid: boolean;

    try {
      isSessionValid = await sessionService.validateSession(payload.sessionId, payload.userId);
    } catch {
      throw new AppError(
        "Session service temporarily unavailable",
        HttpStatusCode.SERVICE_UNAVAILABLE,
        ErrorCode.SERVICE_UNAVAILABLE,
      );
    }

    if (!isSessionValid) {
      throw new AppError(
        ErrorMessages.SESSION_EXPIRED,
        HttpStatusCode.UNAUTHORIZED,
        ErrorCode.SESSION_EXPIRED,
      );
    }

    req.user = {
      userId: payload.userId,
      sessionId: payload.sessionId,
    };

    next();
  };
}
