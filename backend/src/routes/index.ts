import { Router } from "express";

import { authRouter } from "../modules/auth/auth.module.js";

import { ResponseHandler } from "../shared/handlers/response.handler.js";
import { HttpStatusCode } from "../shared/constants/http-status.js";
import { ApiRoutes } from "../shared/constants/api-routes.js";
import { taskRouter } from "../modules/tasks/task.module.js";
import { analyticsRouter } from "../modules/analytics/analytics.module.js";

import { isMongoDBConnected } from "../infrastructure/database/mongodb.js";
import { isRedisConnected } from "../infrastructure/cache/redis.js";

const router = Router();

// Health check
router.get(ApiRoutes.HEALTH, (_req, res) => {
  const mongodb = isMongoDBConnected();
  const redis = isRedisConnected();

  const isHealthy = mongodb && redis;

  ResponseHandler.success(
    res,
    isHealthy ? "Service is healthy" : "Service is degraded",
    {
      status: isHealthy ? "healthy" : "degraded",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      services: {
        mongodb: mongodb ? "connected" : "disconnected",
        redis: redis ? "connected" : "disconnected",
      },
    },
    isHealthy ? HttpStatusCode.OK : HttpStatusCode.SERVICE_UNAVAILABLE,
  );
});

// Module routes
router.use(ApiRoutes.AUTH, authRouter);
router.use(ApiRoutes.TASKS, taskRouter);
router.use(ApiRoutes.ANALYTICS, analyticsRouter);

export default router;
