import { HttpStatusCode } from "../constants/http-status.js";
import { ErrorCode } from "./error-codes.js";

export class AppError extends Error {
  public readonly isOperational = true;

  constructor(
    message: string,
    public readonly statusCode: HttpStatusCode = HttpStatusCode.INTERNAL_SERVER_ERROR,
    public readonly code: ErrorCode = ErrorCode.INTERNAL_SERVER_ERROR,
    public readonly details?: unknown,
  ) {
    super(message);

    this.name = "AppError";

    Error.captureStackTrace(this, this.constructor);
  }
}
