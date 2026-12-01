import { createFileRoute } from "@tanstack/react-router";
import { PageGate } from "@/components/dashboard/PageGate";

export const Route = createFileRoute("/dashboard/$page/")({
  component: DashboardPage,
});

function DashboardPage() {
  const { page } = Route.useParams();
  return <PageGate page={page} />;
}
