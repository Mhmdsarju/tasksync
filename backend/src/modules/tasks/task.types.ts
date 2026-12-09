import type { TaskStatus, TaskPriority } from "./task.enums.js";

import type { PaginationMeta } from "../../shared/utils/pagination.js";

export interface ITask {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICreateTask {
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: Date | null;
}

export interface IUpdateTask {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: Date | null;
}

export type TaskSortBy = "createdAt" | "updatedAt" | "dueDate" | "title";

export type SortOrder = "asc" | "desc";

export interface ITaskQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  overdue?: boolean;
  sortBy?: TaskSortBy;
  sortOrder?: SortOrder;
}

export interface IPaginatedTasks {
  tasks: ITask[];
  pagination: PaginationMeta;
}
