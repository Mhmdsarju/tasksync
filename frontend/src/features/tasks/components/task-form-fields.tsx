import type { UseFormReturn } from "react-hook-form";

import { priorities, statuses, statusLabels } from "../types/task.types";

import type { TaskFormValues } from "../schemas/task.schema";

interface TaskFormFieldsProps {
  form: UseFormReturn<TaskFormValues>;
  isEditing: boolean;
  busy: boolean;
}

export function TaskFormFields({ form, isEditing, busy }: TaskFormFieldsProps) {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <fieldset disabled={busy} className="form-stack">
      <label>
        Title
        <input
          {...register("title")}
          maxLength={100}
          placeholder="Enter task title"
          aria-invalid={!!errors.title}
        />
        <small>{errors.title?.message}</small>
      </label>

      <label>
        Description
        <textarea
          {...register("description")}
          rows={4}
          maxLength={2000}
          placeholder="Enter task description"
          aria-invalid={!!errors.description}
        />
        <small>{errors.description?.message}</small>
      </label>

      <div className="form-grid">
        <label>
          Priority
          <select {...register("priority")}>
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
          <small>{errors.priority?.message}</small>
        </label>

        {isEditing && (
          <label>
            Status
            <select {...register("status")}>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </select>
            <small>{errors.status?.message}</small>
          </label>
        )}
      </div>

      <label>
        Due date (optional)
        <input type="datetime-local" {...register("dueDate")} aria-invalid={!!errors.dueDate} />
        <small>{errors.dueDate?.message}</small>
      </label>
    </fieldset>
  );
}
