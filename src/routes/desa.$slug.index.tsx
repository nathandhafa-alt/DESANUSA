import { createFileRoute } from "@tanstack/react-router";
import { VillageHome } from "@/components/village/VillagePages";

export const Route = createFileRoute("/desa/$slug/")({
  component: VillageHome,
});
