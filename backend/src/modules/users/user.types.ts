export interface IUser {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserWithPassword extends IUser {
  passwordHash: string;
}

export interface ICreateUser {
  name: string;
  email: string;
  passwordHash: string;
}
