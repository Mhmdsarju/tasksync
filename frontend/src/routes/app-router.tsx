import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useAuthStore } from "@/stores/auth.store";
import { Loading } from "@/components/common/states";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { AuthPage } from "@/features/auth/pages/auth-page";
import { DashboardPage } from "@/features/dashboard/pages/dashboard-page";
import { TasksPage } from "@/features/tasks/pages/tasks-page";
import { AnalyticsPage } from "@/features/analytics/pages/analytics-page";
function Guard({ publicOnly = false }: { publicOnly?: boolean }) {
  const status = useAuthStore((s) => s.status);
  if (status === "initializing") return <Loading />;
  if (publicOnly)
    return status === "authenticated" ? <Navigate to="/dashboard" replace /> : <Outlet />;
  return status === "authenticated" ? <Outlet /> : <Navigate to="/login" replace />;
}
export function AppRouter() {
  return (
    <Routes>
      <Route element={<Guard publicOnly />}>
        <Route path="/login" element={<AuthPage key="login" />} />
        <Route path="/register" element={<AuthPage key="register" signup />} />
      </Route>
      <Route element={<Guard />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
        </Route>
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route
        path="*"
        element={
          <main className="state">
            <h1>Page not found</h1>
            <a href="/">Return home</a>
          </main>
        }
      />
    </Routes>
  );
}
