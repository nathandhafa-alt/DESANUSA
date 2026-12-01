import { createFileRoute } from "@tanstack/react-router";
import { InvestmentDiscovery } from "@/components/public/PublicDiscoveryPages";

export const Route = createFileRoute("/investasi/")({
  component: InvestmentDiscovery,
});
