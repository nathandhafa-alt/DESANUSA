import { createFileRoute } from "@tanstack/react-router";
import { VillageContact } from "@/components/village/VillagePages";

export const Route = createFileRoute("/desa/$slug/kontak")({
  component: VillageContact,
});
