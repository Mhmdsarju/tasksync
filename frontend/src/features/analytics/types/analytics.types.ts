export interface TaskAnalytics {
  overview: {
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
    overdue: number;
    completionRate: number;
  };
  priorityDistribution: {
    low: number;
    medium: number;
    high: number;
  };
  weeklyCompletion: {
    date: string;
    count: number;
  }[];
}
