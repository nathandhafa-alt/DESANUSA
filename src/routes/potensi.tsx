import { createFileRoute } from "@tanstack/react-router";
import { PotentialDiscovery } from "@/components/public/PublicDiscoveryPages";

export const Route = createFileRoute("/potensi")({
  component: PotentialDiscovery,
});
