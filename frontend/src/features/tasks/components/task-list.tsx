import { Pencil, Trash2, CheckCircle2, RotateCcw } from "lucide-react";
import { statusLabels, type ITask } from "../types/task.types";
export function TaskList({
  tasks,
  onEdit,
  onDelete,
  onToggle,
  busy,
}: {
  tasks: ITask[];
  onEdit: (task: ITask) => void;
  onDelete: (task: ITask) => void;
  onToggle: (task: ITask) => void;
  busy: boolean;
}) {
  return (
    <div className="task-list">
      <div className="task-row task-head">
        <span>Task name</span>
        <span>Status</span>
        <span>Priority</span>
        <span>Due date</span>
        <span>Actions</span>
      </div>
      {tasks.map((task) => {
        const overdue =
          task.dueDate && Date.parse(task.dueDate) < Date.now() && task.status !== "COMPLETED";
        return (
          <article className="task-row" key={task.id}>
            <div className="task-name">
              <strong>{task.title}</strong>
              {task.description && <p>{task.description}</p>}
            </div>
            <div>
              <span className={`badge ${task.status.toLowerCase()}`}>
                {statusLabels[task.status]}
              </span>
            </div>
            <div>
              <span className={`badge ${task.priority.toLowerCase()}`}>
                {task.priority.toLowerCase()}
              </span>
            </div>
            <div className="due-date">
              {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}
              {overdue && <span className="overdue">Overdue</span>}
            </div>
            <div className="row-actions">
              <button
                className="icon-button"
                aria-label={task.status === "COMPLETED" ? "Reopen task" : "Complete task"}
                disabled={busy}
                onClick={() => onToggle(task)}
              >
                {task.status === "COMPLETED" ? <RotateCcw size={17} /> : <CheckCircle2 size={17} />}
              </button>
              <button className="icon-button" aria-label="Edit task" onClick={() => onEdit(task)}>
                <Pencil size={17} />
              </button>
              <button
                className="icon-button danger-text"
                aria-label="Delete task"
                onClick={() => onDelete(task)}
              >
                <Trash2 size={17} />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
