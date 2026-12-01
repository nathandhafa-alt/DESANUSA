import { createFileRoute } from "@tanstack/react-router";
import { NewsDiscovery } from "@/components/public/PublicDiscoveryPages";

export const Route = createFileRoute("/berita/")({
  component: NewsDiscovery,
});
