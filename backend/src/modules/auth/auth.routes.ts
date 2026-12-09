import { Router } from "express";
import type { RequestHandler } from "express";

import type { AuthController } from "./auth.controller.js";

import { registerSchema, loginSchema } from "./auth.validation.js";

import { validate } from "../../shared/middlewares/validate.middleware.js";

import {
  authRateLimiter,
  refreshRateLimiter,
} from "../../shared/middlewares/rate-limit.middleware.js";

export function createAuthRoutes(
  authController: AuthController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.post(
    "/register",
    authRateLimiter,
    validate({ body: registerSchema }),
    authController.register,
  );

  router.post("/login", authRateLimiter, validate({ body: loginSchema }), authController.login);

  router.post("/refresh", refreshRateLimiter, authController.refresh);

  router.post("/logout", authenticate, authController.logout);

  router.get("/me", authenticate, authController.getMe);

  return router;
}
