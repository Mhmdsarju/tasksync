import type { IAnalyticsAggregation } from "./analytics.types.js";

export interface IAnalyticsRepository {
  getTaskAnalytics(userId: string, startDate: Date, endDate: Date): Promise<IAnalyticsAggregation>;
}
