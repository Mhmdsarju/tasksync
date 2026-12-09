import type { IUserRepository } from "./user.repository.interface.js";
import type { IUserService } from "./user.service.interface.js";

import type { IUser, IUserWithPassword, ICreateUser } from "./user.types.js";

import { UserMapper } from "./user.mapper.js";

import { AppError } from "../../shared/errors/app-error.js";
import { ErrorCode } from "../../shared/errors/error-codes.js";
import { ErrorMessages } from "../../shared/constants/error-messages.js";
import { HttpStatusCode } from "../../shared/constants/http-status.js";

export class UserService implements IUserService {
  constructor(private readonly userRepository: IUserRepository) {}

  async createUser(data: ICreateUser): Promise<IUser> {
    const email = data.email.trim().toLowerCase();

    const exists = await this.userRepository.existsByEmail(email);

    if (exists) {
      throw new AppError(
        ErrorMessages.EMAIL_ALREADY_EXISTS,
        HttpStatusCode.CONFLICT,
        ErrorCode.EMAIL_ALREADY_EXISTS,
      );
    }

    const userData = UserMapper.toDB({
      ...data,
      name: data.name.trim(),
      email,
    });

    const user = await this.userRepository.create(userData);

    return UserMapper.fromDB(user);
  }

  async getUserById(id: string): Promise<IUser> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new AppError(
        ErrorMessages.USER_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorCode.USER_NOT_FOUND,
      );
    }

    return UserMapper.fromDB(user);
  }

  async findUserByEmail(email: string): Promise<IUser | null> {
    const user = await this.userRepository.findByEmail(email.trim().toLowerCase());

    return user ? UserMapper.fromDB(user) : null;
  }

  async findUserForAuthentication(email: string): Promise<IUserWithPassword | null> {
    const user = await this.userRepository.findByEmailWithPassword(email.trim().toLowerCase());

    if (!user || !user.passwordHash) {
      return null;
    }

    return {
      ...UserMapper.fromDB(user),
      passwordHash: user.passwordHash,
    };
  }
}
