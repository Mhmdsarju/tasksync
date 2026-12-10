export const SocketEvents = {
  CONNECTION: "connection",
  DISCONNECT: "disconnect",

  TASK_CREATED: "task:created",
  TASK_UPDATED: "task:updated",
  TASK_DELETED: "task:deleted",
} as const;

export const SocketRooms = {
  USER: (userId: string): string => `user:${userId}`,
  SESSION: (sessionId: string): string => `session:${sessionId}`,
} as const;
