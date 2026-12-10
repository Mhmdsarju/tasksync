import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { QueryKeys } from "@/constants/query-keys";
import { queryClient } from "@/lib/query-client";
import { errorMessage } from "@/utils/error.utils";
import { getTasks, createTask, updateTask, deleteTask } from "../api/task.api";
import type { TaskFilters, TaskInput } from "../types/task.types";

export function invalidateTasks() {
  void queryClient.invalidateQueries({ queryKey: QueryKeys.TASKS.ALL });
  void queryClient.invalidateQueries({ queryKey: QueryKeys.ANALYTICS.ALL });
}

export function useTasks(filters: TaskFilters) {
  return useQuery({
    queryKey: QueryKeys.TASKS.LIST(filters),
    queryFn: ({ signal }) => getTasks(filters, signal),
  });
}

export function useTaskActions() {
  const onError = (error: unknown) => toast.error(errorMessage(error));
  const create = useMutation({
    mutationFn: createTask,
    onError,
    onSuccess: () => {
      invalidateTasks();
      toast.success("Task created");
    },
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<TaskInput> }) => updateTask(id, input),
    onError,
    onSuccess: () => {
      invalidateTasks();
      toast.success("Task updated");
    },
  });

  const remove = useMutation({
    mutationFn: deleteTask,
    onError,
    onSuccess: () => {
      invalidateTasks();
      toast.success("Task deleted");
    },
  });


  return { create, update, remove };
}
