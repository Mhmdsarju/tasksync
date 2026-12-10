import { io, type Socket } from "socket.io-client";
import { config } from "@/config/env";
import type { ITask } from "@/features/tasks/types/task.types";
interface ServerEvents {
  "task:created": (task: ITask) => void;
  "task:updated": (task: ITask) => void;
  "task:deleted": (data: { taskId: string }) => void;
}
export const socket: Socket<ServerEvents> = io(config.socketUrl, {
  autoConnect: false,
  reconnection: true,
});
