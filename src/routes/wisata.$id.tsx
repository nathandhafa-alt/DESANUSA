import { createFileRoute } from "@tanstack/react-router";
import { TourismDetail } from "@/components/public/PublicDiscoveryPages";

export const Route = createFileRoute("/wisata/$id")({
  component: function TourismDetailRoute(){ const {id}=Route.useParams(); return <TourismDetail id={id}/>; },
});
