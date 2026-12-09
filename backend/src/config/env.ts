import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),

  PORT: z.coerce.number().int().min(1).max(65535).default(8000),

  MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//, "Invalid MongoDB URI"),

  REDIS_URL: z.string().regex(/^rediss?:\/\//, "Invalid Redis URL"),

  JWT_ACCESS_SECRET: z.string().min(32, "JWT secret must contain at least 32 characters"),

  JWT_ACCESS_EXPIRES_IN: z
    .string()
    .regex(/^[1-9]\d*[smhd]$/, "Invalid JWT expiry format")
    .default("15m"),

  REFRESH_TOKEN_EXPIRES_IN_DAYS: z.coerce.number().int().positive().default(7),

  CLIENT_URL: z.url(),

  LOG_LEVEL: z.enum(["error", "warn", "info", "debug"]).default("info"),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  process.stderr.write(
    `Invalid environment configuration:\n${JSON.stringify(
      z.flattenError(result.error),
      null,
      2,
    )}\n`,
  );

  process.exit(1);
}

const env = result.data;

export const config = Object.freeze({
  nodeEnv: env.NODE_ENV,
  port: env.PORT,

  isDevelopment: env.NODE_ENV === "development",
  isProduction: env.NODE_ENV === "production",

  mongodbUri: env.MONGODB_URI,
  redisUrl: env.REDIS_URL,

  jwtAccessSecret: env.JWT_ACCESS_SECRET,
  jwtAccessExpiresIn: env.JWT_ACCESS_EXPIRES_IN,

  refreshTokenExpiresInDays: env.REFRESH_TOKEN_EXPIRES_IN_DAYS,

  refreshTokenTTL: env.REFRESH_TOKEN_EXPIRES_IN_DAYS * 24 * 60 * 60,

  refreshCookieMaxAge: env.REFRESH_TOKEN_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000,

  clientUrl: env.CLIENT_URL,
  logLevel: env.LOG_LEVEL,
});
