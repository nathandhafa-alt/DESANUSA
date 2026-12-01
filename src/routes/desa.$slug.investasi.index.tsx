import { createFileRoute } from "@tanstack/react-router";
import { VillageInvestmentList } from "@/components/village/VillagePages";

export const Route = createFileRoute("/desa/$slug/investasi/")({
  component: VillageInvestmentList,
});
