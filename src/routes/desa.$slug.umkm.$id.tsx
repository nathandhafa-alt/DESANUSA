import { createFileRoute } from "@tanstack/react-router";
import { VillageUmkmDetail } from "@/components/village/VillagePages";

export const Route = createFileRoute("/desa/$slug/umkm/$id")({
  component: function RouteComponent(){const {id}=Route.useParams();return <VillageUmkmDetail id={id}/>},
});
