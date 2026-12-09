import type { IRegisterData, ILoginData, IAuthResult } from "./auth.types.js";

import type { IUser } from "../users/user.types.js";

export interface IAuthService {
  register(data: IRegisterData): Promise<IAuthResult>;

  login(data: ILoginData): Promise<IAuthResult>;

  refresh(refreshToken: string): Promise<IAuthResult>;

  logout(sessionId: string): Promise<void>;

  getMe(userId: string): Promise<IUser>;
}
