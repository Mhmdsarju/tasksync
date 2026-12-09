import type { IBaseRepository } from "../../shared/interfaces/base-repository.interface.js";

import type { ITaskDocument, TaskDocument } from "./task.model.js";

import type { ITaskQuery } from "./task.types.js";

export interface ITaskListResult {
  tasks: TaskDocument[];
  totalItems: number;
}

export interface ITaskRepository extends IBaseRepository<ITaskDocument, TaskDocument> {
  findByIdAndUserId(id: string, userId: string): Promise<TaskDocument | null>;

  findAllByUserId(userId: string, query: ITaskQuery): Promise<ITaskListResult>;

  updateByIdAndUserId(
    id: string,
    userId: string,
    data: Partial<ITaskDocument>,
  ): Promise<TaskDocument | null>;

  deleteByIdAndUserId(id: string, userId: string): Promise<boolean>;
}
