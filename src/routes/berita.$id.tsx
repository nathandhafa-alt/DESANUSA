import { createFileRoute } from "@tanstack/react-router";
import { NewsDetail } from "@/components/public/PublicDiscoveryPages";

export const Route = createFileRoute("/berita/$id")({
  component: function NewsDetailRoute(){ const {id}=Route.useParams(); return <NewsDetail id={id}/>; },
});
