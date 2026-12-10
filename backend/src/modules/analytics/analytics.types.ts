import type { TaskPriority } from "../tasks/task.enums.js";

export interface ITaskOverview {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  overdue: number;
  completionRate: number;
}

export interface IPriorityDistribution {
  low: number;
  medium: number;
  high: number;
}

export interface IWeeklyCompletion {
  date: string;
  count: number;
}

export interface ITaskAnalytics {
  overview: ITaskOverview;
  priorityDistribution: IPriorityDistribution;
  weeklyCompletion: IWeeklyCompletion[];
}

// MongoDB aggregation result types

export type IOverviewAggregation = Omit<ITaskOverview, "completionRate">;

export interface IPriorityAggregation {
  _id: TaskPriority;
  count: number;
}

export interface IWeeklyCompletionAggregation {
  _id: string;
  count: number;
}

export interface IAnalyticsAggregation {
  overview: IOverviewAggregation[];
  priorityDistribution: IPriorityAggregation[];
  weeklyCompletion: IWeeklyCompletionAggregation[];
}
