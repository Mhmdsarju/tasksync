import type { ITask } from "../../modules/tasks/task.types.js";

export interface ISocketService {
  emitTaskCreated(userId: string, task: ITask): void;

  emitTaskUpdated(userId: string, task: ITask): void;

  emitTaskDeleted(userId: string, taskId: string): void;

  disconnectSession(sessionId: string): void;
}

export interface ServerToClientEvents {
  "task:created": (task: ITask) => void;

  "task:updated": (task: ITask) => void;

  "task:deleted": (data: { taskId: string }) => void;
}

export type ClientToServerEvents = Record<never, never>;

export type InterServerEvents = Record<never, never>;

export interface SocketData {
  userId: string;
  sessionId: string;
  expiresAt: number;
}
