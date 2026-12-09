import type { Response, CookieOptions } from "express";

import { config } from "../../config/env.js";
import { CookieNames } from "../constants/cookie.constants.js";
import { ApiRoutes } from "../constants/api-routes.js";

import type { Request } from "express";

import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { ErrorMessages } from "../constants/error-messages.js";
import { HttpStatusCode } from "../constants/http-status.js";

function getCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: "strict",
    path: `${ApiRoutes.BASE}${ApiRoutes.AUTH}`,
  };
}

export function setRefreshTokenCookie(
  res: Response,
  refreshToken: string,
  expiresAt: string,
): void {
  res.cookie(CookieNames.REFRESH_TOKEN, refreshToken, {
    ...getCookieOptions(),
    maxAge: Math.max(0, Date.parse(expiresAt) - Date.now()),
  });
}

export function clearRefreshTokenCookie(res: Response): void {
  res.clearCookie(CookieNames.REFRESH_TOKEN, getCookieOptions());
}

export function getRefreshTokenCookie(req: Request): string {
  const refreshToken = req.cookies?.[CookieNames.REFRESH_TOKEN];

  if (typeof refreshToken !== "string" || !refreshToken) {
    throw new AppError(
      ErrorMessages.REFRESH_TOKEN_NOT_FOUND,
      HttpStatusCode.UNAUTHORIZED,
      ErrorCode.REFRESH_TOKEN_MISSING,
    );
  }

  return refreshToken;
}