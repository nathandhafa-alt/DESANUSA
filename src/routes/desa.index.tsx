import { createFileRoute } from "@tanstack/react-router";
import { VillageDirectory } from "@/components/public/PublicDiscoveryPages";

export const Route = createFileRoute("/desa/")({
  component: VillageDirectory,
});
