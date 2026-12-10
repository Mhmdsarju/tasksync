import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuthStore } from "@/stores/auth.store";
import { AnalyticsContent } from "@/features/analytics/components/analytics-content";


export function DashboardPage() {

  const user = useAuthStore((state) => state.user);

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1>Hello, {user?.name.split(" ")[0]}</h1>
          <p className="muted">Here is how your work is shaping up.</p>
        </div>
        <Link className="button" to="/tasks">
          Manage tasks <ArrowRight size={18} />
        </Link>
      </div>
      <AnalyticsContent />
    </>
  );
}
