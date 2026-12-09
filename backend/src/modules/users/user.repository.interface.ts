import type { IBaseRepository } from "../../shared/interfaces/base-repository.interface.js";
import type { IUserDocument, UserDocument } from "./user.model.js";

export interface IUserRepository extends IBaseRepository<IUserDocument, UserDocument> {
  findByEmail(email: string): Promise<UserDocument | null>;

  findByEmailWithPassword(email: string): Promise<UserDocument | null>;

  existsByEmail(email: string): Promise<boolean>;
}
