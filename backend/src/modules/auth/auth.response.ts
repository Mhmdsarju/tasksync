import type { Response } from "express";
import type { IAuthResult, IAuthResponse } from "./auth.types.js";

import { ResponseHandler } from "../../shared/handlers/response.handler.js";
import { HttpStatusCode } from "../../shared/constants/http-status.js";
import { setRefreshTokenCookie } from "../../shared/utils/cookie.js";

export function sendAuthResponse(
  res: Response,
  result: IAuthResult,
  message: string,
  statusCode: HttpStatusCode = HttpStatusCode.OK,
): void {
  setRefreshTokenCookie(res, result.refreshToken, result.refreshTokenExpiresAt);

  const data: IAuthResponse = {
    user: result.user,
    accessToken: result.accessToken,
  };

  res.setHeader("Cache-Control", "no-store");

  ResponseHandler.success(res, message, data, statusCode);
}
