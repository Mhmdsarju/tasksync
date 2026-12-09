import { BaseRepository } from "../../infrastructure/database/repositories/base.repository.js";
import { UserModel } from "./user.model.js";

import type { IUserDocument, UserDocument } from "./user.model.js";
import type { IUserRepository } from "./user.repository.interface.js";

export class UserRepository extends BaseRepository<IUserDocument> implements IUserRepository {
  constructor() {
    super(UserModel);
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.model.findOne({ email }).exec();
  }

  async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
    return this.model.findOne({ email }).select("+passwordHash").exec();
  }

  async existsByEmail(email: string): Promise<boolean> {
    const user = await this.model.exists({ email }).exec();

    return user !== null;
  }
}
