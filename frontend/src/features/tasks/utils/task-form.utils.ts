import type { ITask, TaskInput } from "../types/task.types";
import type { TaskFormValues } from "../schemas/task.schema";

export function toLocalDate(value: string | null | undefined): string {
  if (!value) return "";

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) return "";

  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function getTaskFormDefaults(task?: ITask): TaskFormValues {
  return {
    title: task?.title ?? "",
    description: task?.description ?? "",
    priority: task?.priority ?? "MEDIUM",
    status: task?.status ?? "PENDING",
    dueDate: toLocalDate(task?.dueDate),
  };
}

export function toTaskInput(values: TaskFormValues, isEditing: boolean): TaskInput {
  return {
    title: values.title,
    description: values.description,
    priority: values.priority,

    dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : null,

    ...(isEditing ? { status: values.status } : {}),
  };
}
