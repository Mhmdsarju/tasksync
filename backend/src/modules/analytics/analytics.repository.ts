import { Types } from "mongoose";

import { TaskModel } from "../tasks/task.model.js";
import { TaskStatus } from "../tasks/task.enums.js";

import type { IAnalyticsRepository } from "./analytics.repository.interface.js";
import type { IAnalyticsAggregation } from "./analytics.types.js";

export class AnalyticsRepository implements IAnalyticsRepository {
  async getTaskAnalytics(
    userId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<IAnalyticsAggregation> {
    const [result] = await TaskModel.aggregate<IAnalyticsAggregation>([
      {
        $match: {
          userId: new Types.ObjectId(userId),
        },
      },
      {
        $facet: {
          overview: [
            {
              $group: {
                _id: null,

                total: {
                  $sum: 1,
                },

                pending: {
                  $sum: {
                    $cond: [{ $eq: ["$status", TaskStatus.PENDING] }, 1, 0],
                  },
                },

                inProgress: {
                  $sum: {
                    $cond: [
                      {
                        $eq: ["$status", TaskStatus.IN_PROGRESS],
                      },
                      1,
                      0,
                    ],
                  },
                },

                completed: {
                  $sum: {
                    $cond: [{ $eq: ["$status", TaskStatus.COMPLETED] }, 1, 0],
                  },
                },

                overdue: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $ne: ["$dueDate", null] },
                          { $lt: ["$dueDate", endDate] },
                          {
                            $ne: ["$status", TaskStatus.COMPLETED],
                          },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
              },
            },
            {
              $project: {
                _id: 0,
              },
            },
          ],

          priorityDistribution: [
            {
              $group: {
                _id: "$priority",
                count: { $sum: 1 },
              },
            },
          ],

          weeklyCompletion: [
            {
              $match: {
                status: TaskStatus.COMPLETED,
                completedAt: {
                  $gte: startDate,
                  $lte: endDate,
                },
              },
            },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$completedAt",
                    timezone: "UTC",
                  },
                },
                count: { $sum: 1 },
              },
            },
            {
              $sort: {
                _id: 1,
              },
            },
          ],
        },
      },
    ]).exec();

    return (
      result ?? {
        overview: [],
        priorityDistribution: [],
        weeklyCompletion: [],
      }
    );
  }
}
