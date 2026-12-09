export const CookieNames = {
  REFRESH_TOKEN: "refreshToken",
} as const;

export const CookieMaxAge = {
  REFRESH_TOKEN: 7 * 24 * 60 * 60 * 1000,
} as const;
