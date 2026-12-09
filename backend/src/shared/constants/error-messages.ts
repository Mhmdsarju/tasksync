export const ErrorMessages = {
  // Common
  INTERNAL_SERVER_ERROR: "Internal server error",
  BAD_REQUEST: "Bad request",
  VALIDATION_FAILED: "Validation failed",
  RESOURCE_NOT_FOUND: "Resource not found",
  ROUTE_NOT_FOUND: "Route not found",
  TOO_MANY_REQUESTS: "Too many requests. Please try again later.",

  // Authentication
  UNAUTHORIZED: "Unauthorized",
  FORBIDDEN: "You do not have permission to perform this action",
  INVALID_EMAIL_OR_PASSWORD: "Invalid email or password",
  ACCESS_TOKEN_NOT_FOUND: "Access token not found",
  INVALID_ACCESS_TOKEN: "Invalid access token",
  ACCESS_TOKEN_EXPIRED: "Access token expired",
  INVALID_REFRESH_TOKEN: "Invalid refresh token",
  REFRESH_TOKEN_NOT_FOUND: "Refresh token not found",
  SESSION_EXPIRED: "Session expired. Please login again.",
  SESSION_NOT_FOUND: "Session not found",

  // User
  USER_NOT_FOUND: "User not found",
  USER_ALREADY_EXISTS: "User already exists",
  EMAIL_ALREADY_EXISTS: "Email already exists",

  // Task
  TASK_NOT_FOUND: "Task not found",
  INVALID_TASK_ID: "Invalid task ID",
  TASK_CREATION_FAILED: "Failed to create task",
  TASK_UPDATE_FAILED: "Failed to update task",
  TASK_DELETION_FAILED: "Failed to delete task",
  INVALID_TASK_STATUS: "Invalid task status",
  INVALID_TASK_PRIORITY: "Invalid task priority",

  // OTP
  INVALID_OTP: "Invalid OTP",
  OTP_EXPIRED: "OTP expired or not found",
} as const;
