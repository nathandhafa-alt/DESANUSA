import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/public/AboutPage";

export const Route = createFileRoute("/tentang")({
  component: AboutPage,
});
