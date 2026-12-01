import { Outlet, createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/layouts/DashboardLayout";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — DESANUSA" },
      { name: "description", content: "Dashboard pengguna DESANUSA sesuai peran: warga, UMKM, mitra, perangkat desa, dan pemerintah daerah." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  ),
});
