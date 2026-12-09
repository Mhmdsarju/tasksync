import type { Response } from "express";

import { HttpStatusCode } from "../constants/http-status.js";
import { ErrorCode } from "../errors/error-codes.js";

import type { ApiSuccessResponse, ApiErrorResponse } from "../interfaces/api-response.interface.js";

export class ResponseHandler {
  static success<T>(
    res: Response,
    message: string,
    data?: T,
    status: HttpStatusCode = HttpStatusCode.OK,
  ): Response {
    const response: ApiSuccessResponse<T> = {
      success: true,
      message,
      ...(data !== undefined ? { data } : {}),
    };

    return res.status(status).json(response);
  }

  static error<T>(
    res: Response,
    message: string,
    code: ErrorCode,
    status: HttpStatusCode = HttpStatusCode.BAD_REQUEST,
    error?: T,
  ): Response {
    const response: ApiErrorResponse<T> = {
      success: false,
      message,
      code,
      ...(error !== undefined ? { error } : {}),
    };

    return res.status(status).json(response);
  }

  static noContent(res: Response): Response {
    return res.status(HttpStatusCode.NO_CONTENT).end();
  }
}
