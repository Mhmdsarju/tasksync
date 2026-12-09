import type { RequestHandler } from "express";

import { verifyAccessToken } from "../../infrastructure/security/jwt.js";
import { redisClient } from "../../infrastructure/cache/redis.js";

import { RedisKeys } from "../constants/redis-keys.js";
import { ErrorMessages } from "../constants/error-messages.js";
import { HttpStatusCode } from "../constants/http-status.js";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";

export const authenticate: RequestHandler = async (req, _res, next): Promise<void> => {
  const authorization = req.headers.authorization;

  const match = authorization?.match(/^Bearer\s+(\S+)$/i);
  const token = match?.[1];

  if (!token) {
    throw new AppError(
      ErrorMessages.ACCESS_TOKEN_NOT_FOUND,
      HttpStatusCode.UNAUTHORIZED,
      ErrorCode.ACCESS_TOKEN_MISSING,
    );
  }

  const payload = verifyAccessToken(token);

  if (!redisClient.isReady) {
    throw new AppError(
      "Authentication service temporarily unavailable",
      HttpStatusCode.SERVICE_UNAVAILABLE,
      ErrorCode.SERVICE_UNAVAILABLE,
    );
  }

  let sessionExists: number;

  try {
    sessionExists = await redisClient.exists(RedisKeys.SESSION(payload.sessionId));
  } catch {
    throw new AppError(
      "Authentication service temporarily unavailable",
      HttpStatusCode.SERVICE_UNAVAILABLE,
      ErrorCode.SERVICE_UNAVAILABLE,
    );
  }

  if (!sessionExists) {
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
