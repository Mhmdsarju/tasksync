import { Router } from "express";

import { ResponseHandler } from "../shared/handlers/response.handler.js";
import { HttpStatusCode } from "../shared/constants/http-status.js";

import { isMongoDBConnected } from "../infrastructure/database/mongodb.js";
import { isRedisConnected } from "../infrastructure/cache/redis.js";

const router = Router();

router.get("/health", (_req, res) => {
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

export default router;
