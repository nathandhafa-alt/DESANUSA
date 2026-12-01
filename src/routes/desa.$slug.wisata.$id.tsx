import { createFileRoute } from "@tanstack/react-router";
import { VillageTourismDetail } from "@/components/village/VillagePages";

export const Route = createFileRoute("/desa/$slug/wisata/$id")({
  component: function RouteComponent(){const {id}=Route.useParams();return <VillageTourismDetail id={id}/>},
});
