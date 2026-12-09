import type { ITask, ICreateTask, IUpdateTask, ITaskQuery, IPaginatedTasks } from "./task.types.js";

export interface ITaskService {
  createTask(userId: string, data: ICreateTask): Promise<ITask>;

  getTaskById(userId: string, taskId: string): Promise<ITask>;

  getTasks(userId: string, query: ITaskQuery): Promise<IPaginatedTasks>;

  updateTask(userId: string, taskId: string, data: IUpdateTask): Promise<ITask>;

  deleteTask(userId: string, taskId: string): Promise<void>;
}
