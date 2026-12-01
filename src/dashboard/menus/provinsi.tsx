import {
  LayoutDashboard,
  Bell,
  Map,
  Building2,
  MapPinned,
  Store,
  Handshake,
  ChartNoAxesColumnIncreasing,
  FileBarChart,
  ClipboardCheck,
} from "lucide-react";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import { RoleOverview, ActivityList } from "@/components/dashboard/RolePages";
import { ContentSubmissionsPage } from "@/components/dashboard/ContentSubmissionsPage";
import type { MenuItem } from "../types";

export const menu: MenuItem[] = [
  { key: "ringkasan", label: "Ringkasan Provinsi", icon: LayoutDashboard, component: RoleOverview },
  {
    key: "kabupaten",
    label: "Kabupaten / Kota",
    icon: Building2,
    component: () => (
      <ActivityList
        kind="villages"
        title="Kabupaten / Kota"
        description="Direktori kabupaten dan kota di Jawa Tengah."
      />
    ),
  },
  { key: "peta", label: "Peta Wilayah", icon: Map, component: RoleOverview },
  {
    key: "desa",
    label: "Distribusi Desa",
    icon: MapPinned,
    component: () => (
      <ActivityList
        kind="villages"
        title="Distribusi Desa"
        description="Sebaran desa dan potensi lintas kabupaten."
      />
    ),
  },
  {
    key: "wisata",
    label: "Statistik Wisata",
    icon: ChartNoAxesColumnIncreasing,
    component: () => (
      <ActivityList
        kind="tourism"
        title="Statistik Wisata"
        description="Pemantauan destinasi wisata provinsi."
      />
    ),
  },
  {
    key: "umkm",
    label: "Statistik UMKM",
    icon: Store,
    component: () => (
      <ActivityList
        kind="umkm"
        title="Statistik UMKM"
        description="Direktori dan perkembangan UMKM provinsi."
      />
    ),
  },
  {
    key: "persetujuan-konten",
    label: "Persetujuan Destinasi & UMKM",
    icon: ClipboardCheck,
    component: ContentSubmissionsPage,
  },
  {
    key: "investasi",
    label: "Investasi & Kemitraan",
    icon: Handshake,
    component: () => (
      <ActivityList
        kind="opportunities"
        title="Investasi Provinsi"
        description="Peluang dan kemitraan lintas wilayah."
      />
    ),
  },
  {
    key: "pembangunan",
    label: "Pemantauan Pembangunan",
    icon: ChartNoAxesColumnIncreasing,
    component: () => (
      <ActivityList
        kind="projects"
        title="Pembangunan Provinsi"
        description="Progress program dan proyek pembangunan desa."
      />
    ),
  },
  {
    key: "laporan",
    label: "Laporan",
    icon: FileBarChart,
    component: () => (
      <ActivityList
        kind="reports"
        title="Laporan Provinsi"
        description="Rekap laporan lintas kabupaten."
      />
    ),
  },
  { key: "notifikasi", label: "Notifikasi", icon: Bell, component: NotificationsPage },
];
