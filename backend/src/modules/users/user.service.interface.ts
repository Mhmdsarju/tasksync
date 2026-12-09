import type { IUser, IUserWithPassword, ICreateUser } from "./user.types.js";

export interface IUserService {
  createUser(data: ICreateUser): Promise<IUser>;

  getUserById(id: string): Promise<IUser>;

  findUserByEmail(email: string): Promise<IUser | null>;

  findUserForAuthentication(email: string): Promise<IUserWithPassword | null>;
}
