import type { Response, CookieOptions } from "express";

import { config } from "../../config/env.js";
import { CookieNames } from "../constants/cookie.constants.js";
import { ApiRoutes } from "../constants/api-routes.js";

const getCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: config.isProduction,
  sameSite: "strict",
  path: `${ApiRoutes.BASE}${ApiRoutes.AUTH}`,
});

export const setRefreshTokenCookie = (res: Response, refreshToken: string): void => {
  res.cookie(CookieNames.REFRESH_TOKEN, refreshToken, {
    ...getCookieOptions(),
    maxAge: config.refreshCookieMaxAge,
  });
};

export const clearRefreshTokenCookie = (res: Response): void => {
  res.clearCookie(CookieNames.REFRESH_TOKEN, getCookieOptions());
};
