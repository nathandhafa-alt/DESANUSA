import { createFileRoute } from "@tanstack/react-router";
import { RegionalExplorer } from "@/components/public/PublicDiscoveryPages";

export const Route = createFileRoute("/wilayah")({
  component: RegionalExplorer,
});
