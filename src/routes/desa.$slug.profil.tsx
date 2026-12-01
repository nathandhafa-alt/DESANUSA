import { createFileRoute } from "@tanstack/react-router";
import { VillageProfile } from "@/components/village/VillagePages";

export const Route = createFileRoute("/desa/$slug/profil")({
  component: VillageProfile,
});
