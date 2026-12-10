import { AnalyticsRepository } from "./analytics.repository.js";
import { AnalyticsService } from "./analytics.service.js";
import { AnalyticsController } from "./analytics.controller.js";

import type { IAnalyticsRepository } from "./analytics.repository.interface.js";
import type { IAnalyticsService } from "./analytics.service.interface.js";

import { createAnalyticsRoutes } from "./analytics.routes.js";

import { authenticate } from "../../config/container.js";

const analyticsRepository: IAnalyticsRepository = new AnalyticsRepository();

const analyticsService: IAnalyticsService = new AnalyticsService(analyticsRepository);

const analyticsController = new AnalyticsController(analyticsService);

export const analyticsRouter = createAnalyticsRoutes(analyticsController, authenticate);
