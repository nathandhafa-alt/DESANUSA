import { createFileRoute } from "@tanstack/react-router";
import { UmkmDiscovery } from "@/components/public/PublicDiscoveryPages";

export const Route = createFileRoute("/umkm/")({
  component: UmkmDiscovery,
});
