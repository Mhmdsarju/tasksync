import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import { z } from "zod";

import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { ErrorMessages } from "../constants/error-messages.js";
import { HttpStatusCode } from "../constants/http-status.js";
import { ResponseHandler } from "../handlers/response.handler.js";
import { logger } from "../../infrastructure/logger/logger.js";

export const errorMiddleware: ErrorRequestHandler = (error: unknown, req, res, next): void => {
  if (res.headersSent) {
    next(error);
    return;
  }

  // Custom application errors
  if (error instanceof AppError) {
    if (error.statusCode >= 500) {
      logger.error("Application error", {
        code: error.code,
        statusCode: error.statusCode,
        method: req.method,
      });
    }

    ResponseHandler.error(res, error.message, error.code, error.statusCode, error.details);

    return;
  }

  // Zod validation errors
  if (error instanceof z.ZodError) {
    ResponseHandler.error(
      res,
      ErrorMessages.VALIDATION_FAILED,
      ErrorCode.VALIDATION_ERROR,
      HttpStatusCode.BAD_REQUEST,
      error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );

    return;
  }

  // Mongoose validation errors
  if (error instanceof mongoose.Error.ValidationError) {
    ResponseHandler.error(
      res,
      ErrorMessages.VALIDATION_FAILED,
      ErrorCode.VALIDATION_ERROR,
      HttpStatusCode.BAD_REQUEST,
      Object.keys(error.errors).map((field) => ({
        field,
        message: "Invalid field value",
      })),
    );

    return;
  }

  // Invalid MongoDB ObjectId
  if (error instanceof mongoose.Error.CastError) {
    ResponseHandler.error(
      res,
      ErrorMessages.BAD_REQUEST,
      ErrorCode.BAD_REQUEST,
      HttpStatusCode.BAD_REQUEST,
    );

    return;
  }

  // MongoDB duplicate key error
  if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
    const isDuplicateEmail = error.keyPattern?.email !== undefined;

    ResponseHandler.error(
      res,
      isDuplicateEmail ? ErrorMessages.EMAIL_ALREADY_EXISTS : "Resource already exists",
      isDuplicateEmail ? ErrorCode.EMAIL_ALREADY_EXISTS : ErrorCode.RESOURCE_ALREADY_EXISTS,
      HttpStatusCode.CONFLICT,
    );

    return;
  }

  // Invalid JSON request body
  if (error instanceof SyntaxError && "type" in error && error.type === "entity.parse.failed") {
    ResponseHandler.error(
      res,
      "Invalid JSON request body",
      ErrorCode.BAD_REQUEST,
      HttpStatusCode.BAD_REQUEST,
    );

    return;
  }

  // Unexpected errors
  logger.error("Unhandled application error", {
    errorName: error instanceof Error ? error.name : "UnknownError",
    method: req.method,
  });

  ResponseHandler.error(
    res,
    ErrorMessages.INTERNAL_SERVER_ERROR,
    ErrorCode.INTERNAL_SERVER_ERROR,
    HttpStatusCode.INTERNAL_SERVER_ERROR,
  );
};
