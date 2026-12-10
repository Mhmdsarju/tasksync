import axios, { type InternalAxiosRequestConfig } from "axios";
import { config } from "@/config/env";
import { ApiEndpoints } from "@/constants/api-endpoints";
import { useAuthStore } from "@/stores/auth.store";
import { queryClient } from "./query-client";
import { unwrap, type ApiSuccessResponse, type ApiErrorResponse } from "@/types/api.types";
import type { IAuthResponse } from "@/features/auth/types/auth.types";

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _version?: number;
}

const options = { baseURL: config.apiUrl, withCredentials: true, timeout: 15000 };

export const api = axios.create(options);

export const authApi = axios.create(options);

let flight: Promise<IAuthResponse> | null = null;

export function clearSession() {
  useAuthStore.getState().clearAuth();
  queryClient.clear();
}

export function refreshAccessToken(): Promise<IAuthResponse> {

  if (flight) return flight;

  const version = useAuthStore.getState().sessionVersion;

  flight = authApi
    .post<ApiSuccessResponse<IAuthResponse>>(ApiEndpoints.AUTH.REFRESH)
    .then(({ data }) => {
      const result = unwrap(data);
      if (useAuthStore.getState().sessionVersion !== version) throw new Error("Session changed");
      useAuthStore.getState().updateAuth(result);
      return result;
    })
    .catch((error: unknown) => {
      if (
        useAuthStore.getState().sessionVersion === version &&
        (useAuthStore.getState().status === "initializing" ||
          (axios.isAxiosError(error) && error.response?.status === 401))
      )
        clearSession();
      throw error;
    })
    .finally(() => {
      flight = null;
    });

  return flight;

}

api.interceptors.request.use((request: RetryConfig) => {

  const state = useAuthStore.getState();
  if (request._version !== undefined && request._version !== state.sessionVersion)
    throw new Error("Session changed");
  request._version = state.sessionVersion;
  if (state.accessToken) request.headers.set("Authorization", `Bearer ${state.accessToken}`);
  return request;

});

api.interceptors.response.use(

  (response) => response,

  async (error: unknown) => {

    if (!axios.isAxiosError<ApiErrorResponse>(error)) throw error;
    const request = error.config as RetryConfig | undefined;
    const state = useAuthStore.getState();

    if (!request || request._version !== state.sessionVersion || error.response?.status !== 401)
      throw error;

    const code = error.response.data?.code;

    if (["SESSION_EXPIRED", "SESSION_NOT_FOUND", "INVALID_ACCESS_TOKEN"].includes(code ?? "")) {
      clearSession();
      throw error;
    }

    if (code !== "ACCESS_TOKEN_EXPIRED" || request._retry) throw error;
    request._retry = true;
    if (
      !state.accessToken ||
      request.headers.get("Authorization") === `Bearer ${state.accessToken}`
    )
      await refreshAccessToken();
    if (request._version !== useAuthStore.getState().sessionVersion) throw error;

    return api(request);
  },
);
