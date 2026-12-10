import { statuses, priorities, statusLabels, type TaskFilters } from "../types/task.types";
export function TaskFiltersBar({
  filters,
  onChange,
}: {
  filters: TaskFilters;
  onChange: (patch: Partial<TaskFilters>) => void;
}) {
  return (
    <div className="filters">
      <input
        aria-label="Search tasks"
        placeholder="Search tasks…"
        value={filters.search ?? ""}
        onChange={(e) => onChange({ search: e.target.value })}
      />
      <select
        aria-label="Filter status"
        value={filters.status ?? ""}
        onChange={(e) => onChange({ status: statuses.find((s) => s === e.target.value) })}
      >
        <option value="">All statuses</option>
        {statuses.map((s) => (
          <option key={s} value={s}>
            {statusLabels[s]}
          </option>
        ))}
      </select>
      <select
        aria-label="Filter priority"
        value={filters.priority ?? ""}
        onChange={(e) => onChange({ priority: priorities.find((p) => p === e.target.value) })}
      >
        <option value="">All priorities</option>
        {priorities.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </select>
      <select
        aria-label="Sort tasks"
        value={`${filters.sortBy}:${filters.sortOrder}`}
        onChange={(e) => {
          const [by, order] = e.target.value.split(":");
          onChange({
            sortBy: by as TaskFilters["sortBy"],
            sortOrder: order as TaskFilters["sortOrder"],
          });
        }}
      >
        <option value="createdAt:desc">Newest first</option>
        <option value="createdAt:asc">Oldest first</option>
        <option value="dueDate:asc">Due date</option>
        <option value="title:asc">Title A–Z</option>
      </select>
      <label className="check-label">
        <input
          type="checkbox"
          checked={filters.overdue === true}
          onChange={(e) => onChange({ overdue: e.target.checked || undefined })}
        />{" "}
        Overdue only
      </label>
    </div>
  );
}
