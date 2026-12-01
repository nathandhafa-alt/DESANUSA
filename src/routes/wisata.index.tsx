import { createFileRoute } from "@tanstack/react-router";
import { TourismDiscovery } from "@/components/public/PublicDiscoveryPages";

export const Route = createFileRoute("/wisata/")({
  component: TourismDiscovery,
});
