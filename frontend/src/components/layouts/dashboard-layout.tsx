import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  ListTodo,
  ChartNoAxesCombined,
  Layers3,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth.store";
import { logout } from "@/features/auth/api/auth.api";
import { clearSession } from "@/lib/axios";
import { errorMessage } from "@/utils/error.utils";
import { useRealtime } from "@/hooks/use-realtime";
const links = [
  { to: "/dashboard", label: "Overview", Icon: LayoutDashboard },
  { to: "/tasks", label: "My tasks", Icon: ListTodo },
  { to: "/analytics", label: "Analytics", Icon: ChartNoAxesCombined },
];
export function DashboardLayout() {
  const [open, setOpen] = useState(false);
  const user = useAuthStore((s) => s.user);
  const connected = useRealtime();
  const signout = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      clearSession();
      toast.success("Signed out");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  return (
    <div className="shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <Layers3 /> TaskSync
          <button
            className="mobile-close icon-button"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
          >
            <X />
          </button>
        </div>
        <p className="eyebrow">WORKSPACE</p>
        <nav aria-label="Main navigation">
          {links.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}>
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="profile">
            <span className="avatar">{user?.name.slice(0, 1).toUpperCase()}</span>
            <div>
              <strong>{user?.name}</strong>
              <small>{user?.email}</small>
            </div>
          </div>
          <button className="signout" disabled={signout.isPending} onClick={() => signout.mutate()}>
            <LogOut size={18} />
            {signout.isPending ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </aside>
      {open && (
        <button className="overlay" aria-label="Close navigation" onClick={() => setOpen(false)} />
      )}
      <div className="workspace">
        <header className="topbar">
          <button
            className="mobile-menu icon-button"
            aria-label="Open navigation"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
          <span className="muted">Personal workspace</span>
          <span className="connection">
            <span className={`dot ${connected ? "online" : "offline"}`} />
            {connected ? "Live sync" : "Sync offline"}
          </span>
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
