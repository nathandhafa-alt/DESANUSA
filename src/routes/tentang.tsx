import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/public/PublicDiscoveryPages";

export const Route = createFileRoute("/tentang")({
  component: AboutPage,
});
