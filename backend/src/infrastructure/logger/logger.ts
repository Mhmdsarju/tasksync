import winston from "winston";

import { config } from "../../config/env.js";

const { combine, timestamp, errors, json, printf, colorize } = winston.format;

const developmentFormat = combine(
  timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  errors({ stack: true }),
  colorize(),
  printf(({ timestamp, level, message, stack, ...metadata }) => {
    const extra = Object.keys(metadata).length ? ` ${JSON.stringify(metadata)}` : "";

    return `${timestamp} [${level}]: ${stack ?? message}${extra}`;
  }),
);

const productionFormat = combine(timestamp(), errors({ stack: true }), json());

export const logger = winston.createLogger({
  level: config.logLevel,

  defaultMeta: {
    service: "tasksync-backend",
  },

  format: config.isProduction ? productionFormat : developmentFormat,

  transports: [new winston.transports.Console()],

  exitOnError: false,
});
