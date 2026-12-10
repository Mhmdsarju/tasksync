import type { Server } from "socket.io";

import type { ITask } from "../../modules/tasks/task.types.js";

import type {
  ISocketService,
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData,
} from "./socket.interface.js";

import { SocketEvents, SocketRooms } from "./socket.events.js";

type SocketServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

export class SocketService implements ISocketService {
  private io: SocketServer | null = null;

  initialize(io: SocketServer): void {
    this.io = io;
  }

  emitTaskCreated(userId: string, task: ITask): void {
    this.io?.to(SocketRooms.USER(userId)).emit(SocketEvents.TASK_CREATED, task);
  }

  emitTaskUpdated(userId: string, task: ITask): void {
    this.io?.to(SocketRooms.USER(userId)).emit(SocketEvents.TASK_UPDATED, task);
  }

  emitTaskDeleted(userId: string, taskId: string): void {
    this.io?.to(SocketRooms.USER(userId)).emit(SocketEvents.TASK_DELETED, { taskId });
  }

  disconnectSession(sessionId: string): void {
    this.io?.in(SocketRooms.SESSION(sessionId)).disconnectSockets(true);
  }
}
