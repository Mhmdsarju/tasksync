import { Types } from "mongoose";

import type { ITask, ICreateTask, IUpdateTask } from "./task.types.js";

import type { ITaskDocument, TaskDocument } from "./task.model.js";

import { TaskStatus, TaskPriority } from "./task.enums.js";

export class TaskMapper {
  static toDB(userId: string, data: ICreateTask): Partial<ITaskDocument> {
    return {
      userId: new Types.ObjectId(userId),
      title: data.title,
      description: data.description ?? "",
      status: TaskStatus.PENDING,
      priority: data.priority ?? TaskPriority.MEDIUM,
      dueDate: data.dueDate ?? null,
      completedAt: null,
    };
  }

  static fromDB(document: TaskDocument): ITask {
    return {
      id: document._id.toString(),
      userId: document.userId.toString(),
      title: document.title,
      description: document.description,
      status: document.status,
      priority: document.priority,
      dueDate: document.dueDate,
      completedAt: document.completedAt,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
    };
  }

  static toUpdateDB(data: IUpdateTask): Partial<ITaskDocument> {
    return {
      ...(data.title !== undefined && {
        title: data.title,
      }),

      ...(data.description !== undefined && {
        description: data.description,
      }),

      ...(data.status !== undefined && {
        status: data.status,
      }),

      ...(data.priority !== undefined && {
        priority: data.priority,
      }),

      ...(data.dueDate !== undefined && {
        dueDate: data.dueDate,
      }),
    };
  }
}
