import { isAxiosError } from "axios";
import type { ApiErrorResponse } from "@/types/api.types";

export function errorMessage(error: unknown): string {

  if (isAxiosError<ApiErrorResponse>(error))
    return error.response?.data?.message ?? "Unable to reach the server. Please try again.";
  return error instanceof Error ? error.message : "Something went wrong.";
}
