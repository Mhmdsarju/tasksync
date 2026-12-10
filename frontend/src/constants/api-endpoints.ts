export const ApiEndpoints = {
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
  },
  TASKS: { BASE: "/tasks", BY_ID: (id: string) => `/tasks/${id}` },
  ANALYTICS: { TASKS: "/analytics/tasks" },
} as const;
