import { createFileRoute } from "@tanstack/react-router";
import { VillageTourismList } from "@/components/village/VillagePages";

export const Route = createFileRoute("/desa/$slug/wisata/")({
  component: VillageTourismList,
});
