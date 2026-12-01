import { createFileRoute } from "@tanstack/react-router";
import { VillagePotentialList } from "@/components/village/VillagePages";

export const Route = createFileRoute("/desa/$slug/potensi/")({
  component: VillagePotentialList,
});
