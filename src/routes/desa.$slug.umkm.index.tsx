import { createFileRoute } from "@tanstack/react-router";
import { VillageUmkmList } from "@/components/village/VillagePages";

export const Route = createFileRoute("/desa/$slug/umkm/")({
  component: VillageUmkmList,
});
