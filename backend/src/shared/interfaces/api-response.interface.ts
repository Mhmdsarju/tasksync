import type { ErrorCode } from "../errors/error-codes.js";

export interface ApiSuccessResponse<T = unknown> {
  success: true;
  message: string;
  data?: T;
}

export interface ApiErrorResponse<T = unknown> {
  success: false;
  message: string;
  code: ErrorCode;
  error?: T;
}

export type ApiResponse<T = unknown, E = unknown> = ApiSuccessResponse<T> | ApiErrorResponse<E>;
