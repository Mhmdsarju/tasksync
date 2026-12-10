export interface IUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}
export interface IAuthResponse {
  user: IUser;
  accessToken: string;
}
export interface ILoginData {
  email: string;
  password: string;
}
export interface IRegisterData extends ILoginData {
  name: string;
}
