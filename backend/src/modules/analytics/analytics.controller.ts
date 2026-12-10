import type { Request, Response } from "express";

import type { IAnalyticsService } from "./analytics.service.interface.js";

import { ResponseHandler } from "../../shared/handlers/response.handler.js";
import { SuccessMessages } from "../../shared/constants/success-messages.js";
import { getAuthenticatedUser } from "../../shared/utils/auth.utils.js";

export class AnalyticsController {
  constructor(private readonly analyticsService: IAnalyticsService) {}

  getTaskAnalytics = async (req: Request, res: Response): Promise<void> => {
    const { userId } = getAuthenticatedUser(req);

    const analytics = await this.analyticsService.getTaskAnalytics(userId);

    ResponseHandler.success(res, SuccessMessages.ANALYTICS_FETCHED, analytics);
  };
}
