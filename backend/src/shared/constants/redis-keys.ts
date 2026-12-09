export const RedisKeys = {
  SESSION: (sessionId: string): string => `tasksync:session:${sessionId}`,

  USER_SESSIONS: (userId: string): string => `tasksync:user:sessions:${userId}`,
} as const;
