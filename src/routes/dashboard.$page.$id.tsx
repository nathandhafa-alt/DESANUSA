import { createFileRoute } from "@tanstack/react-router";
import { PageGate } from "@/components/dashboard/PageGate";

export const Route = createFileRoute("/dashboard/$page/$id")({
  component: DashboardDetailPage,
});

function DashboardDetailPage() {
  const { page, id } = Route.useParams();
  return <PageGate page={page} id={id} />;
}
