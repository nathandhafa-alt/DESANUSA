import { createFileRoute } from "@tanstack/react-router";
import { InvestmentDetail } from "@/components/public/PublicDiscoveryPages";

export const Route = createFileRoute("/investasi/$id")({
  component: function InvestmentDetailRoute(){ const {id}=Route.useParams(); return <InvestmentDetail id={id}/>; },
});
