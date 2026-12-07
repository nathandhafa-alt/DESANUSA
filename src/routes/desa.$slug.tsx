import { Outlet, createFileRoute } from "@tanstack/react-router";
import { useVillageBySlug } from "@/hooks/use-data";
import { VillageLayout } from "@/layouts/VillageLayout";

export const Route = createFileRoute("/desa/$slug")({
  head: () => ({
    meta: [
      { title: "Portal Desa — DESANUSA" },
      { name: "description", content: "Portal desa di platform DESANUSA." },
      { property: "og:title", content: "Portal Desa — DESANUSA" },
      { property: "og:description", content: "Portal desa di platform DESANUSA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VillagePortal,
});

/** Dark cinematic portal shell: identical for every village, content comes from the selected village. */
function VillagePortal() {
  const { slug } = Route.useParams();
  const village = useVillageBySlug(slug);
  return (
    <VillageLayout village={village}>
      <Outlet />
    </VillageLayout>
  );
}
