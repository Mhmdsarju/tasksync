import type { IUser } from "../users/user.types.js";

export interface IRegisterData {
  name: string;
  email: string;
  password: string;
}

export interface ILoginData {
  email: string;
  password: string;
}

export interface IAuthResponse {
  user: IUser;
  accessToken: string;
}

export interface IAuthResult extends IAuthResponse {
  refreshToken: string;
  refreshTokenExpiresAt: string;
}
