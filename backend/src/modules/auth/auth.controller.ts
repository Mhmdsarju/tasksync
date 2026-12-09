import type { Request, Response } from "express";

import type { IAuthService } from "./auth.service.interface.js";
import type { IRegisterData, ILoginData } from "./auth.types.js";

import { sendAuthResponse } from "./auth.response.js";

import { ResponseHandler } from "../../shared/handlers/response.handler.js";
import { SuccessMessages } from "../../shared/constants/success-messages.js";
import { HttpStatusCode } from "../../shared/constants/http-status.js";

import { getAuthenticatedUser } from "../../shared/utils/auth.utils.js";

import { getRefreshTokenCookie, clearRefreshTokenCookie } from "../../shared/utils/cookie.js";

export class AuthController {
  constructor(private readonly authService: IAuthService) {}

  register = async (_req: Request, res: Response): Promise<void> => {
    const data = res.locals.validated.body as IRegisterData;

    const result = await this.authService.register(data);

    sendAuthResponse(res, result, SuccessMessages.USER_REGISTERED, HttpStatusCode.CREATED);
  };

  login = async (_req: Request, res: Response): Promise<void> => {
    const data = res.locals.validated.body as ILoginData;

    const result = await this.authService.login(data);

    sendAuthResponse(res, result, SuccessMessages.LOGIN_SUCCESSFUL);
  };

  refresh = async (req: Request, res: Response): Promise<void> => {
    const refreshToken = getRefreshTokenCookie(req);

    const result = await this.authService.refresh(refreshToken);

    sendAuthResponse(res, result, SuccessMessages.TOKEN_REFRESHED);
  };

  logout = async (req: Request, res: Response): Promise<void> => {
    const { sessionId } = getAuthenticatedUser(req);

    await this.authService.logout(sessionId);

    clearRefreshTokenCookie(res);

    ResponseHandler.success(res, SuccessMessages.LOGOUT_SUCCESSFUL);
  };

  getMe = async (req: Request, res: Response): Promise<void> => {
    const { userId } = getAuthenticatedUser(req);

    const user = await this.authService.getMe(userId);

    ResponseHandler.success(res, SuccessMessages.PROFILE_FETCHED, user);
  };
}
