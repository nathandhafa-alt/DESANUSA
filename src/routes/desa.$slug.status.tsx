import { createFileRoute } from "@tanstack/react-router";
import { VillageStatus } from "@/components/village/VillagePages";

export const Route = createFileRoute("/desa/$slug/status")({
  component: VillageStatus,
});
