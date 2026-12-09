import type { RequestHandler } from "express";

import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { ErrorMessages } from "../constants/error-messages.js";
import { HttpStatusCode } from "../constants/http-status.js";

export const notFoundMiddleware: RequestHandler = (_req, _res, next): void => {
  next(
    new AppError(
      ErrorMessages.ROUTE_NOT_FOUND,
      HttpStatusCode.NOT_FOUND,
      ErrorCode.ROUTE_NOT_FOUND,
    ),
  );
};
