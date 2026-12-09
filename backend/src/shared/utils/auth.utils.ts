import type { Request } from "express";
import type { AuthenticatedUser } from "../types/auth.types.js";

import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { ErrorMessages } from "../constants/error-messages.js";
import { HttpStatusCode } from "../constants/http-status.js";

export function getAuthenticatedUser(req: Request): AuthenticatedUser {
  if (!req.user) {
    throw new AppError(
      ErrorMessages.UNAUTHORIZED,
      HttpStatusCode.UNAUTHORIZED,
      ErrorCode.UNAUTHORIZED,
    );
  }

  return req.user;
}
