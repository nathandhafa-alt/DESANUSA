import { createFileRoute } from "@tanstack/react-router";
import { UmkmDetail } from "@/components/public/PublicDiscoveryPages";

export const Route = createFileRoute("/umkm/$id")({
  component: function UmkmDetailRoute(){ const {id}=Route.useParams(); return <UmkmDetail id={id}/>; },
});
