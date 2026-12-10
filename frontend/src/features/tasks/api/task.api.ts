import { api } from "@/lib/axios";
import { ApiEndpoints } from "@/constants/api-endpoints";
import { unwrap, type ApiSuccessResponse } from "@/types/api.types";
import type { ITask, TaskInput, TaskFilters, TaskList } from "../types/task.types";


export async function getTasks(filters: TaskFilters, signal?: AbortSignal) {
  return unwrap(
    (
      await api.get<ApiSuccessResponse<TaskList>>(ApiEndpoints.TASKS.BASE, {
        params: filters,
        signal,
      })
    ).data,
  );
}

export async function createTask(input: TaskInput) {
  const { title, description, priority, dueDate } = input;
  return unwrap(
    (
      await api.post<ApiSuccessResponse<ITask>>(ApiEndpoints.TASKS.BASE, {
        title,
        description,
        priority,
        dueDate,
      })
    ).data,
  );
}

export async function updateTask(id: string, input: Partial<TaskInput>) {
  return unwrap(
    (await api.patch<ApiSuccessResponse<ITask>>(ApiEndpoints.TASKS.BY_ID(id), input)).data,
  );
}

export async function deleteTask(id: string) {
  await api.delete(ApiEndpoints.TASKS.BY_ID(id));
}
