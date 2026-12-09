import { UserRepository } from "./user.repository.js";
import { UserService } from "./user.service.js";

import type { IUserRepository } from "./user.repository.interface.js";
import type { IUserService } from "./user.service.interface.js";

const userRepository: IUserRepository = new UserRepository();

export const userService: IUserService = new UserService(userRepository);
