import { Navigate, createFileRoute } from "@tanstack/react-router";
import { MENUS } from "@/dashboard/registry";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardHome,
});

/** Sends each role to the first page of its own menu. */
function DashboardHome() {
  const { user } = useAuth();
  if (!user) return null;
  const first = MENUS[user.role][0];
  return first ? <Navigate to="/dashboard/$page" params={{ page: first.key }} replace /> : null;
}
