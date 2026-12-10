import { Loading, ErrorState } from "@/components/common/states";
import { errorMessage } from "@/utils/error.utils";
import { useAnalytics } from "../hooks/use-analytics";
import { StatCards } from "./stat-cards";
import { DistributionChart } from "./distribution-chart";
import { WeeklyChart } from "./weekly-chart";

export function AnalyticsContent() {


  const query = useAnalytics();

  if (query.isPending) return <Loading />;
  if (query.isError)
    return <ErrorState message={errorMessage(query.error)} retry={() => void query.refetch()} />;
  const { overview, priorityDistribution: p, weeklyCompletion } = query.data;

  return (

    <div className="content-stack">
      <StatCards overview={overview} />
      <section className="panel completion">
        <div>
          <h2>Completion rate</h2>
          <p className="muted">
            {overview.completed} of {overview.total} tasks completed
          </p>
        </div>
        <strong>{overview.completionRate}%</strong>
        <progress value={overview.completionRate} max={100} aria-label="Completion rate" />
      </section>
      <div className="chart-grid">
        <DistributionChart
          title="Task status"
          items={[
            { name: "Pending", value: overview.pending, color: "#94a3b8" },
            { name: "In progress", value: overview.inProgress, color: "#6366f1" },
            { name: "Completed", value: overview.completed, color: "#10b981" },
          ]}
        />
        <DistributionChart
          title="Priority breakdown"
          items={[
            { name: "Low", value: p.low, color: "#10b981" },
            { name: "Medium", value: p.medium, color: "#f59e0b" },
            { name: "High", value: p.high, color: "#ef4444" },
          ]}
        />
      </div>
      <WeeklyChart data={weeklyCompletion} />
    </div>
  );
}
