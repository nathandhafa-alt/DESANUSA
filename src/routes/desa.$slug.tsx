import { Outlet, createFileRoute } from "@tanstack/react-router";
import { villages } from "@/data/mock/villages";
import { useVillageBySlug } from "@/hooks/use-data";
import { VillageLayout } from "@/layouts/VillageLayout";

export const Route = createFileRoute("/desa/$slug")({
  head: ({ params }) => {
    const v = villages.find((x) => x.slug === params.slug);
    const title = v ? `${v.name}, Kab. ${v.regency} — Portal Desa DESANUSA` : "Portal Desa — DESANUSA";
    const description = v ? v.description : "Portal desa di platform DESANUSA.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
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
