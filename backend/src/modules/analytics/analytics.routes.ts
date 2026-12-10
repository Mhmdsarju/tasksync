import { Router } from "express";
import type { RequestHandler } from "express";

import type { AnalyticsController } from "./analytics.controller.js";

export function createAnalyticsRoutes(
  analyticsController: AnalyticsController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use(authenticate);

  router.get("/tasks", analyticsController.getTaskAnalytics);

  return router;
}
