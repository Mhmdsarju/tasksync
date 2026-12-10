import { api, authApi } from "@/lib/axios";
import { ApiEndpoints } from "@/constants/api-endpoints";
import { unwrap, type ApiSuccessResponse } from "@/types/api.types";
import type { IAuthResponse, ILoginData, IRegisterData } from "../types/auth.types";

export async function login(data: ILoginData) {
  return unwrap(
    (await authApi.post<ApiSuccessResponse<IAuthResponse>>(ApiEndpoints.AUTH.LOGIN, data)).data,
  );
}

export async function register(data: IRegisterData) {
  return unwrap(
    (await authApi.post<ApiSuccessResponse<IAuthResponse>>(ApiEndpoints.AUTH.REGISTER, data)).data,
  );
}

export async function logout() {
  await api.post(ApiEndpoints.AUTH.LOGOUT);
}
