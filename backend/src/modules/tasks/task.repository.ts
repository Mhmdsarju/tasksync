import { Types } from "mongoose";

import { BaseRepository } from "../../infrastructure/database/repositories/base.repository.js";

import { TaskModel } from "./task.model.js";

import type { ITaskDocument, TaskDocument } from "./task.model.js";

import type { ITaskRepository, ITaskListResult } from "./task.repository.interface.js";

import type { ITaskQuery } from "./task.types.js";

import { TaskStatus } from "./task.enums.js";

import { getPaginationParams } from "../../shared/utils/pagination.js";

type TaskFilter = Record<string, unknown>;

export class TaskRepository extends BaseRepository<ITaskDocument> implements ITaskRepository {
  constructor() {
    super(TaskModel);
  }

  async findByIdAndUserId(id: string, userId: string): Promise<TaskDocument | null> {
    return this.model
      .findOne({
        _id: id,
        userId,
      })
      .exec();
  }

  async findAllByUserId(userId: string, query: ITaskQuery): Promise<ITaskListResult> {
    const { skip, limit } = getPaginationParams(query.page, query.limit);

    const filter = this.buildFilter(userId, query);

    const sortBy = query.sortBy ?? "createdAt";
    const sortOrder = query.sortOrder === "asc" ? 1 : -1;

    const [tasks, totalItems] = await Promise.all([
      this.model
        .find(filter)
        .sort({
          [sortBy]: sortOrder,
          _id: sortOrder,
        })
        .skip(skip)
        .limit(limit)
        .exec(),

      this.model.countDocuments(filter).exec(),
    ]);

    return {
      tasks,
      totalItems,
    };
  }

  async updateByIdAndUserId(
    id: string,
    userId: string,
    data: Partial<ITaskDocument>,
  ): Promise<TaskDocument | null> {
    const { status, ...fields } = data;

    const filter = {
      _id: id,
      userId,
    };

    // Update without changing task status
    if (status === undefined) {
      return this.model
        .findOneAndUpdate(
          filter,
          { $set: fields },
          {
            returnDocument: "after",
            runValidators: true,
          },
        )
        .exec();
    }

    // Update status and completion timestamp atomically
    return this.model
      .findOneAndUpdate(
        filter,
        [
          {
            $set: {
              ...Object.fromEntries(
                Object.entries(fields).map(([key, value]) => [key, { $literal: value }]),
              ),

              status: { $literal: status },

              completedAt:
                status === TaskStatus.COMPLETED
                  ? {
                      $cond: [
                        {
                          $eq: ["$status", TaskStatus.COMPLETED],
                        },
                        {
                          $ifNull: ["$completedAt", "$$NOW"],
                        },
                        "$$NOW",
                      ],
                    }
                  : null,
            },
          },
        ],
        {
          returnDocument: "after",
          updatePipeline: true,
        },
      )
      .exec();
  }

  async deleteByIdAndUserId(id: string, userId: string): Promise<boolean> {
    const result = await this.model
      .deleteOne({
        _id: id,
        userId,
      })
      .exec();

    return result.deletedCount === 1;
  }

  private buildFilter(userId: string, query: ITaskQuery): TaskFilter {
    const filter: TaskFilter = {
      userId: new Types.ObjectId(userId),
    };

    if (query.status !== undefined) {
      filter.status = query.status;
    }

    if (query.priority !== undefined) {
      filter.priority = query.priority;
    }

    if (query.search?.trim()) {
      const search = this.escapeRegex(query.search.trim());

      filter.$or = [
        {
          title: {
            $regex: search,
            $options: "i",
          },
        },
        {
          description: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    const overdueCondition = {
      dueDate: {
        $ne: null,
        $lt: new Date(),
      },
      status: {
        $ne: TaskStatus.COMPLETED,
      },
    };

    if (query.overdue === true) {
      filter.$and = [overdueCondition];
    }

    if (query.overdue === false) {
      filter.$nor = [overdueCondition];
    }

    return filter;
  }

  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
}
