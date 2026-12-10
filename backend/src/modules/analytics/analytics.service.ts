import type { IAnalyticsRepository } from "./analytics.repository.interface.js";
import type { IAnalyticsService } from "./analytics.service.interface.js";

import type {
  ITaskAnalytics,
  ITaskOverview,
  IOverviewAggregation,
  IPriorityDistribution,
  IPriorityAggregation,
  IWeeklyCompletion,
  IWeeklyCompletionAggregation,
} from "./analytics.types.js";

import { TaskPriority } from "../tasks/task.enums.js";

export class AnalyticsService implements IAnalyticsService {
  private readonly REPORTING_DAYS = 7;

  constructor(private readonly analyticsRepository: IAnalyticsRepository) {}

  async getTaskAnalytics(userId: string): Promise<ITaskAnalytics> {
    const endDate = new Date();

    const startDate = this.getStartDate(endDate);

    const result = await this.analyticsRepository.getTaskAnalytics(userId, startDate, endDate);

    return {
      overview: this.buildOverview(result.overview[0]),

      priorityDistribution: this.buildPriorityDistribution(result.priorityDistribution),

      weeklyCompletion: this.buildWeeklyCompletion(result.weeklyCompletion, startDate),
    };
  }

  private getStartDate(endDate: Date): Date {
    const startDate = new Date(endDate);

    startDate.setUTCHours(0, 0, 0, 0);

    startDate.setUTCDate(startDate.getUTCDate() - (this.REPORTING_DAYS - 1));

    return startDate;
  }

  private buildOverview(data?: IOverviewAggregation): ITaskOverview {
    const total = data?.total ?? 0;
    const completed = data?.completed ?? 0;

    const completionRate = total > 0 ? Number(((completed / total) * 100).toFixed(2)) : 0;

    return {
      total,
      pending: data?.pending ?? 0,
      inProgress: data?.inProgress ?? 0,
      completed,
      overdue: data?.overdue ?? 0,
      completionRate,
    };
  }

  private buildPriorityDistribution(data: IPriorityAggregation[]): IPriorityDistribution {
    const distribution: IPriorityDistribution = {
      low: 0,
      medium: 0,
      high: 0,
    };

    for (const item of data) {
      switch (item._id) {
        case TaskPriority.LOW:
          distribution.low = item.count;
          break;

        case TaskPriority.MEDIUM:
          distribution.medium = item.count;
          break;

        case TaskPriority.HIGH:
          distribution.high = item.count;
          break;
      }
    }

    return distribution;
  }

  private buildWeeklyCompletion(
    data: IWeeklyCompletionAggregation[],
    startDate: Date,
  ): IWeeklyCompletion[] {
    const completionMap = new Map<string, number>(data.map((item) => [item._id, item.count]));

    return Array.from({ length: this.REPORTING_DAYS }, (_, index) => {
      const date = new Date(startDate);

      date.setUTCDate(date.getUTCDate() + index);

      const dateKey = date.toISOString().slice(0, 10);

      return {
        date: dateKey,
        count: completionMap.get(dateKey) ?? 0,
      };
    });
  }
}
