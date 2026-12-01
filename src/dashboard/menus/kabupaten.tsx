import {
  LayoutDashboard,
  Bell,
  Map,
  Building2,
  MapPinned,
  ChartNoAxesColumnIncreasing,
  Store,
  Handshake,
  FileBarChart,
} from "lucide-react";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import { RoleOverview, ActivityList } from "@/components/dashboard/RolePages";
import type { MenuItem } from "../types";

export const menu: MenuItem[] = [
  { key: "ringkasan", label: "Ringkasan", icon: LayoutDashboard, component: RoleOverview },
  {
    key: "kecamatan",
    label: "Kelola Kecamatan",
    icon: MapPinned,
    component: () => (
      <ActivityList
        kind="villages"
        title="Daftar Kecamatan"
        description="Wilayah administratif dalam cakupan kabupaten."
      />
    ),
  },
  {
    key: "desa",
    label: "Direktori Desa",
    icon: Building2,
    component: () => (
      <ActivityList
        kind="villages"
        title="Desa Kabupaten"
        description="Direktori desa dalam kabupaten."
      />
    ),
  },
  { key: "peta", label: "Peta Regional", icon: Map, component: RoleOverview },
  {
    key: "analitik",
    label: "Analitik Regional",
    icon: ChartNoAxesColumnIncreasing,
    component: RoleOverview,
  },
  {
    key: "ekonomi",
    label: "Pemantauan Ekonomi",
    icon: Store,
    component: () => (
      <ActivityList
        kind="umkm"
        title="Ekonomi Kabupaten"
        description="Pemantauan UMKM dan pertumbuhan ekonomi."
      />
    ),
  },
  {
    key: "wisata",
    label: "Pemantauan Wisata",
    icon: MapPinned,
    component: () => (
      <ActivityList
        kind="tourism"
        title="Wisata Kabupaten"
        description="Destinasi dan statistik kunjungan."
      />
    ),
  },
  {
    key: "investasi",
    label: "Investasi & Kemitraan",
    icon: Handshake,
    component: () => (
      <ActivityList
        kind="opportunities"
        title="Peluang Kabupaten"
        description="Peluang kemitraan lintas desa."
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
        title="Laporan Kabupaten"
        description="Rekap laporan lintas kecamatan dan desa."
      />
    ),
  },
  { key: "notifikasi", label: "Notifikasi", icon: Bell, component: NotificationsPage },
];
