import { createFileRoute } from "@tanstack/react-router";
import { VillagePotentialDetail } from "@/components/village/VillagePages";

export const Route = createFileRoute("/desa/$slug/potensi/$id")({
  component: function RouteComponent(){const {id}=Route.useParams();return <VillagePotentialDetail id={id}/>},
});
