import { createFileRoute } from "@tanstack/react-router";
import { VillageNewsDetail } from "@/components/village/VillagePages";

export const Route = createFileRoute("/desa/$slug/berita/$id")({
  component: function RouteComponent(){const {id}=Route.useParams();return <VillageNewsDetail id={id}/>},
});
