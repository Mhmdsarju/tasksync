import rateLimit from "express-rate-limit";
import type { RateLimitRequestHandler } from "express-rate-limit";

import { HttpStatusCode } from "../constants/http-status.js";
import { ErrorMessages } from "../constants/error-messages.js";
import { ErrorCode } from "../errors/error-codes.js";
import { ResponseHandler } from "../handlers/response.handler.js";

const createRateLimiter = (windowMs: number, limit: number): RateLimitRequestHandler => {
  return rateLimit({
    windowMs,
    limit,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    handler: (_req, res) => {
      ResponseHandler.error(
        res,
        ErrorMessages.TOO_MANY_REQUESTS,
        ErrorCode.RATE_LIMIT_EXCEEDED,
        HttpStatusCode.TOO_MANY_REQUESTS,
      );
    },
  });
};

export const globalRateLimiter = createRateLimiter(15 * 60 * 1000, 300);

export const authRateLimiter = createRateLimiter(15 * 60 * 1000, 10);

export const refreshRateLimiter = createRateLimiter(15 * 60 * 1000, 30);
