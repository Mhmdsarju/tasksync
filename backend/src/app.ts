import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { config } from "./config/env.js";

import apiRouter from "./routes/index.js";

import { ApiRoutes } from "./shared/constants/api-routes.js";

import { globalRateLimiter } from "./shared/middlewares/rate-limit.middleware.js";
import { notFoundMiddleware } from "./shared/middlewares/not-found.middleware.js";
import { errorMiddleware } from "./shared/middlewares/error.middleware.js";

const app = express();

// Application settings
app.disable("x-powered-by");

// Security middleware
app.use(helmet());

app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Rate limiting
app.use(globalRateLimiter);

// Request parsers
app.use(express.json({ limit: "1mb" }));

app.use(
  express.urlencoded({
    extended: false,
    limit: "1mb",
  }),
);

app.use(cookieParser());

// API routes
app.use(ApiRoutes.BASE, apiRouter);

// Route not found
app.use(notFoundMiddleware);

// Global error handler
app.use(errorMiddleware);

export default app;
