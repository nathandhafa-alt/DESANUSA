import { createFileRoute } from "@tanstack/react-router";
import { VillageInvestmentDetail } from "@/components/village/VillagePages";

export const Route = createFileRoute("/desa/$slug/investasi/$id")({
  component: function RouteComponent(){const {id}=Route.useParams();return <VillageInvestmentDetail id={id}/>},
});
