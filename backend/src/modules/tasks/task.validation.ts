import { z } from "zod";

import { TaskStatus, TaskPriority } from "./task.enums.js";

const titleSchema = z
  .string()
  .trim()
  .min(1, "Task title is required")
  .max(100, "Title must not exceed 100 characters");

const descriptionSchema = z
  .string()
  .trim()
  .max(2000, "Description must not exceed 2000 characters");

const statusSchema = z.enum(TaskStatus);

const prioritySchema = z.enum(TaskPriority);

const dueDateSchema = z.iso
  .datetime({ offset: true })
  .transform((value) => new Date(value))
  .nullable();

export const createTaskSchema = z.strictObject({
  title: titleSchema,
  description: descriptionSchema.optional(),
  priority: prioritySchema.optional(),
  dueDate: dueDateSchema.optional(),
});

export const updateTaskSchema = z
  .strictObject({
    title: titleSchema.optional(),
    description: descriptionSchema.optional(),
    status: statusSchema.optional(),
    priority: prioritySchema.optional(),
    dueDate: dueDateSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const taskIdSchema = z.strictObject({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid task ID"),
});

export const taskQuerySchema = z.strictObject({
  page: z.coerce.number().int().min(1).max(Number.MAX_SAFE_INTEGER).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().max(100).optional(),

  status: statusSchema.optional(),

  priority: prioritySchema.optional(),

  overdue: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),

  sortBy: z.enum(["createdAt", "updatedAt", "dueDate", "title"]).default("createdAt"),

  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});
