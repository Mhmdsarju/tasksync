export const QueryKeys = {
  TASKS: {
    ALL: ["tasks"] as const,
    LIST: (filters: object) => ["tasks", "list", filters] as const,
  },
  ANALYTICS: { ALL: ["analytics"] as const, TASKS: ["analytics", "tasks"] as const },
};
