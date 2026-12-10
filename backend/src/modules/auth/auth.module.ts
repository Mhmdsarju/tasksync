import { AuthService } from "./auth.service.js";
import { AuthController } from "./auth.controller.js";

import type { IAuthService } from "./auth.service.interface.js";

import { userService } from "../users/user.module.js";
import { sessionService } from "../sessions/session.module.js";

import { createAuthRoutes } from "./auth.routes.js";

import { authenticate, socketService } from "../../config/container.js";

const authService: IAuthService = new AuthService(userService, sessionService, socketService);

const authController = new AuthController(authService);

export const authRouter = createAuthRoutes(authController, authenticate);
