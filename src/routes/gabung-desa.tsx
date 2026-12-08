import { createFileRoute } from "@tanstack/react-router";
import { VillageJoinRequestPage } from "@/components/public/VillageJoinRequestPage";
import { MainLayout } from "@/layouts/MainLayout";

export const Route = createFileRoute("/gabung-desa")({
  head: () => ({
    meta: [
      { title: "Ajukan Akun Desa — DESANUSA" },
      {
        name: "description",
        content: "Ajukan akun admin untuk desa yang sudah terdaftar di DESANUSA.",
      },
    ],
  }),
  component: () => (
    <MainLayout>
      <main className="container-page min-h-[70vh] py-10 md:py-16">
        <VillageJoinRequestPage />
      </main>
    </MainLayout>
  ),
});
