import { z } from "zod";
import { priorities, statuses } from "../types/task.types";

export const taskSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title must not exceed 100 characters")
    .regex(/^[a-zA-Z]+$/, "Title must contain only letters"),

  description: z
    .string()
    .trim()
    .max(2000, "Description must not exceed 2000 characters"),

  priority: z.enum(priorities),

  status: z.enum(statuses),

  dueDate: z.string().refine(
    (value) =>
      !value || Number.isFinite(new Date(value).getTime()),
    "Invalid date",
  ),
});

export type TaskFormValues = z.infer<typeof taskSchema>;