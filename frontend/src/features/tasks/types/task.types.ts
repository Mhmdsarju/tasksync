import type { PaginationMeta } from "@/types/api.types";
export const statuses = ["PENDING", "IN_PROGRESS", "COMPLETED"] as const;
export const priorities = ["LOW", "MEDIUM", "HIGH"] as const;
export type TaskStatus = (typeof statuses)[number];
export type TaskPriority = (typeof priorities)[number];
export interface ITask {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
export interface TaskInput {
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string | null;
  status?: TaskStatus;
}
export interface TaskFilters {
  page: number;
  limit: number;
  search?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  overdue?: boolean;
  sortBy: "createdAt" | "updatedAt" | "dueDate" | "title";
  sortOrder: "asc" | "desc";
}
export interface TaskList {
  tasks: ITask[];
  pagination: PaginationMeta;
}
export const statusLabels: Record<TaskStatus, string> = {
  PENDING: "Pending",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
};
