import type { ITaskAnalytics } from "./analytics.types.js";

export interface IAnalyticsService {
  getTaskAnalytics(userId: string): Promise<ITaskAnalytics>;
}
