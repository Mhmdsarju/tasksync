export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data?: T;
}
export interface ApiErrorResponse {
  success: false;
  message: string;
  code: string;
  error?: unknown;
}
export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}
export function unwrap<T>(response: ApiSuccessResponse<T>): T {
  if (response.data === undefined) throw new Error("Missing API response data");
  return response.data;
}
