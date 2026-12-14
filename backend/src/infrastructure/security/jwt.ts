import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { z } from "zod";

import { config } from "../../config/env.js";

import type {
  AccessTokenPayload,
  AuthenticatedUser,
} from "../../shared/types/auth.types.js";

import { AppError } from "../../shared/errors/app-error.js";
import { ErrorCode } from "../../shared/errors/error-codes.js";
import { ErrorMessages } from "../../shared/constants/error-messages.js";
import { HttpStatusCode } from "../../shared/constants/http-status.js";

const accessTokenSchema = z.object({
  userId: z.string().min(1),
  sessionId: z.string().min(1),
  type: z.literal("access"),
  exp: z.number().int(),
});

const JWT_ISSUER = "tasksync";
const JWT_AUDIENCE = "tasksync-client";

export const generateAccessToken = (
  user: AuthenticatedUser,
): string => {
  const payload: Omit<AccessTokenPayload, "exp"> = {
    userId: user.userId,
    sessionId: user.sessionId,
    type: "access",
  };

  const options: SignOptions = {
    algorithm: "HS256",
    expiresIn: config.jwtAccessExpiresIn as SignOptions["expiresIn"] & string,
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  };

  return jwt.sign(payload, config.jwtAccessSecret, options);
};

export const verifyAccessToken = (
  token: string,
): AccessTokenPayload => {
  try {
    const decoded = jwt.verify(token, config.jwtAccessSecret, {
      algorithms: ["HS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });

    return accessTokenSchema.parse(decoded);
  } catch (error: unknown) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError(
        ErrorMessages.ACCESS_TOKEN_EXPIRED,
        HttpStatusCode.UNAUTHORIZED,
        ErrorCode.ACCESS_TOKEN_EXPIRED,
      );
    }

    throw new AppError(
      ErrorMessages.INVALID_ACCESS_TOKEN,
      HttpStatusCode.UNAUTHORIZED,
      ErrorCode.INVALID_ACCESS_TOKEN,
    );
  }
};