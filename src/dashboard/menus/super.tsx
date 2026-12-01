import {
  LayoutDashboard,
  Bell,
  Users,
  ShieldCheck,
  Map,
  Building2,
  MapPinned,
  Tags,
  Settings,
  ScrollText,
} from "lucide-react";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import { RoleOverview, ActivityList, ProfileShortcut } from "@/components/dashboard/RolePages";
import type { MenuItem } from "../types";

export const menu: MenuItem[] = [
  { key: "ringkasan", label: "Ringkasan Global", icon: LayoutDashboard, component: RoleOverview },
  {
    key: "pengguna",
    label: "Manajemen Pengguna",
    icon: Users,
    component: () => (
      <ActivityList
        kind="users"
        title="Pengguna"
        description="Kelola pengguna dan status akun platform."
      />
    ),
  },
  { key: "peran", label: "Peran & Izin", icon: ShieldCheck, component: ProfileShortcut },
  {
    key: "provinsi",
    label: "Provinsi",
    icon: Map,
    component: () => (
      <ActivityList kind="villages" title="Provinsi" description="Data wilayah tingkat provinsi." />
    ),
  },
  {
    key: "kabupaten",
    label: "Kabupaten",
    icon: Building2,
    component: () => (
      <ActivityList
        kind="villages"
        title="Kabupaten"
        description="Kelola data kabupaten dan kota."
      />
    ),
  },
  {
    key: "kecamatan",
    label: "Kecamatan",
    icon: MapPinned,
    component: () => (
      <ActivityList
        kind="villages"
        title="Kecamatan"
        description="Kelola wilayah kecamatan dan cakupannya."
      />
    ),
  },
  {
    key: "desa",
    label: "Manajemen Desa",
    icon: Building2,
    component: () => (
      <ActivityList kind="villages" title="Desa" description="Kelola profil dan status desa." />
    ),
  },
  {
    key: "kategori",
    label: "Kategori Konten",
    icon: Tags,
    component: () => (
      <ActivityList
        kind="news"
        title="Kategori"
        description="Kelola kategori berita, wisata, UMKM, dan potensi."
      />
    ),
  },
  { key: "pengaturan", label: "Pengaturan Platform", icon: Settings, component: ProfileShortcut },
  {
    key: "audit",
    label: "Log Audit",
    icon: ScrollText,
    component: () => (
      <ActivityList
        kind="users"
        title="Log Audit"
        description="Riwayat aktivitas administrasi akun dan data."
      />
    ),
  },
  { key: "notifikasi", label: "Notifikasi", icon: Bell, component: NotificationsPage },
];
