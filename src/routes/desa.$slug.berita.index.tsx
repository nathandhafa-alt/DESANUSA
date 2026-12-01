import { createFileRoute } from "@tanstack/react-router";
import { VillageNewsList } from "@/components/village/VillagePages";

export const Route = createFileRoute("/desa/$slug/berita/")({
  component: VillageNewsList,
});
