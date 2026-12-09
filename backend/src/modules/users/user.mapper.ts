import type { IUserDocument, UserDocument } from "./user.model.js";
import type { IUser, ICreateUser } from "./user.types.js";

export class UserMapper {
  static toDB(user: ICreateUser): Partial<IUserDocument> {
    return {
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
    };
  }

  static fromDB(document: UserDocument): IUser {
    return {
      id: document._id.toString(),
      name: document.name,
      email: document.email,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
    };
  }
}
