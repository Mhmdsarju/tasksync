import { AnalyticsContent } from "../components/analytics-content";


export function AnalyticsPage() {

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE / ANALYTICS</p>
          <h1>Analytics</h1>
          <p className="muted">Understand your workload and progress.</p>
        </div>
      </div>
      <AnalyticsContent />
    </>
  );
}
