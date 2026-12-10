import { ListTodo, CheckCircle2, Clock3, AlertCircle, Activity } from "lucide-react";
import type { TaskAnalytics } from "../types/analytics.types";
export function StatCards({ overview }: { overview: TaskAnalytics["overview"] }) {
  const items = [
    { label: "Total tasks", value: overview.total, Icon: ListTodo },
    { label: "Completed", value: overview.completed, Icon: CheckCircle2 },
    { label: "In progress", value: overview.inProgress, Icon: Activity },
    { label: "Pending", value: overview.pending, Icon: Clock3 },
    { label: "Overdue", value: overview.overdue, Icon: AlertCircle },
  ];
  return (
    <div className="stat-grid">
      {items.map(({ label, value, Icon }) => (
        <article className="panel stat" key={label}>
          <div className="stat-label">
            {label}
            <Icon size={19} />
          </div>
          <strong>{value}</strong>
        </article>
      ))}
    </div>
  );
}
