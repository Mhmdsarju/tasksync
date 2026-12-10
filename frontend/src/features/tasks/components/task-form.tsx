import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

import { TaskFormFields } from "./task-form-fields";

import { taskSchema, type TaskFormValues } from "../schemas/task.schema";

import { getTaskFormDefaults, toTaskInput } from "../utils/task-form.utils";

import type { ITask, TaskInput } from "../types/task.types";

interface TaskFormProps {
  task?: ITask;
  busy: boolean;
  onClose: () => void;
  onSave: (input: TaskInput) => void;
}

export function TaskForm({ task, busy, onClose, onSave }: TaskFormProps) {
  const isEditing = Boolean(task);

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: getTaskFormDefaults(task),
  });

  const handleSubmit = (values: TaskFormValues) => {
    onSave(toTaskInput(values, isEditing));
  };

  return (
    <Modal title={isEditing ? "Edit task" : "Create task"} onClose={onClose} busy={busy}>
      <form className="form-stack" onSubmit={form.handleSubmit(handleSubmit)}>
        <TaskFormFields form={form} isEditing={isEditing} busy={busy} />

        <div className="actions">
          <Button type="button" className="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>

          <Button type="submit" disabled={busy}>
            {busy ? "Saving..." : isEditing ? "Update task" : "Create task"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
