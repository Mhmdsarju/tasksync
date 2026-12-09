import { userService } from "../users/user.module.js";
import { sessionService } from "../sessions/session.module.js";

import { authenticate } from "../../config/container.js";

import { AuthService } from "./auth.service.js";
import { AuthController } from "./auth.controller.js";
import { createAuthRoutes } from "./auth.routes.js";

import type { IAuthService } from "./auth.service.interface.js";

const authService: IAuthService = new AuthService(userService, sessionService);

const authController = new AuthController(authService);

export const authRouter = createAuthRoutes(authController, authenticate);
