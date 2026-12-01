import { LayoutDashboard, Bell, MapPinned, Building2, Map, Store, Handshake, FileBarChart } from "lucide-react";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import { RoleOverview, ActivityList } from "@/components/dashboard/RolePages";
import type { MenuItem } from "../types";

export const menu: MenuItem[] = [
  { key: "ringkasan", label: "Ringkasan", icon: LayoutDashboard, component: RoleOverview },
  { key: "desa", label: "Daftar Desa", icon: Building2, component: () => <ActivityList kind="villages" title="Desa dalam Kecamatan" description="Direktori desa yang berada dalam kewenangan kecamatan." /> },
  { key: "detail-desa", label: "Detail Desa", icon: MapPinned, component: () => <ActivityList kind="villages" title="Detail Desa" description="Informasi ringkas desa binaan." /> },
  { key: "statistik", label: "Statistik Regional", icon: Map, component: RoleOverview },
  { key: "wisata", label: "Pemantauan Wisata", icon: MapPinned, component: () => <ActivityList kind="tourism" title="Wisata Kecamatan" description="Pemantauan destinasi pariwisata." /> },
  { key: "umkm", label: "Pemantauan UMKM", icon: Store, component: () => <ActivityList kind="umkm" title="UMKM Kecamatan" description="Direktori pelaku usaha kecamatan." /> },
  { key: "investasi", label: "Pemantauan Investasi", icon: Handshake, component: () => <ActivityList kind="opportunities" title="Peluang Kecamatan" description="Peluang kemitraan lintas desa." /> },
  { key: "laporan", label: "Laporan", icon: FileBarChart, component: () => <ActivityList kind="reports" title="Laporan Kecamatan" description="Rekap pengaduan dan aspirasi wilayah." /> },
  { key: "notifikasi", label: "Notifikasi", icon: Bell, component: NotificationsPage },
];
