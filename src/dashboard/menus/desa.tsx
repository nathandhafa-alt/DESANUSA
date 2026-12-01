import {
  LayoutDashboard,
  Bell,
  Building2,
  Sprout,
  MapPin,
  Store,
  Handshake,
  FileText,
  MessageSquare,
  Briefcase,
  Newspaper,
  CalendarDays,
  Images,
  Users,
  Settings,
  Megaphone,
  FilePlus2,
} from "lucide-react";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import { ProfileShortcut, RoleOverview, ActivityList } from "@/components/dashboard/RolePages";
import { ContentSubmissionsPage } from "@/components/dashboard/ContentSubmissionsPage";
import type { MenuItem } from "../types";

export const menu: MenuItem[] = [
  { key: "ringkasan", label: "Ringkasan", icon: LayoutDashboard, component: RoleOverview },
  {
    key: "profil-desa",
    label: "Profil Desa",
    icon: Building2,
    component: () => (
      <ActivityList
        kind="villages"
        title="Profil Desa"
        description="Kelola identitas, tata ruang, dan informasi desa."
      />
    ),
  },
  {
    key: "potensi",
    label: "Potensi Desa",
    icon: Sprout,
    component: () => (
      <ActivityList
        kind="tourism"
        title="Potensi Desa"
        description="Kelola data potensi desa dan kawasan unggulan."
      />
    ),
  },
  {
    key: "wisata",
    label: "Wisata",
    icon: MapPin,
    component: () => (
      <ActivityList
        kind="tourism"
        title="Wisata Desa"
        description="Kelola destinasi dan informasi kunjungan."
      />
    ),
  },
  {
    key: "umkm",
    label: "UMKM",
    icon: Store,
    component: () => (
      <ActivityList
        kind="umkm"
        title="UMKM Desa"
        description="Pantau usaha lokal dan katalog produk."
      />
    ),
  },
  {
    key: "pengajuan-konten",
    label: "Kelola Destinasi & UMKM",
    icon: FilePlus2,
    component: ContentSubmissionsPage,
  },
  {
    key: "peluang",
    label: "Peluang Investasi",
    icon: Handshake,
    component: () => (
      <ActivityList
        kind="opportunities"
        title="Peluang Investasi"
        description="Kelola peluang kemitraan desa."
      />
    ),
  },
  {
    key: "proposal",
    label: "Proposal Masuk",
    icon: FileText,
    component: () => (
      <ActivityList
        kind="proposals"
        title="Proposal Masuk"
        description="Telaah proposal mitra untuk desa."
      />
    ),
  },
  {
    key: "komunikasi",
    label: "Komunikasi Mitra",
    icon: MessageSquare,
    component: () => (
      <ActivityList
        kind="proposals"
        title="Komunikasi Kemitraan"
        description="Kelola diskusi proposal dan mitra."
      />
    ),
  },
  {
    key: "proyek",
    label: "Pemantauan Proyek",
    icon: Briefcase,
    component: () => (
      <ActivityList
        kind="projects"
        title="Proyek Desa"
        description="Pantau progress kerja sama desa."
      />
    ),
  },
  {
    key: "laporan-warga",
    label: "Laporan Warga",
    icon: Megaphone,
    component: () => (
      <ActivityList
        kind="reports"
        title="Laporan Warga"
        description="Tanggapi pengaduan dan aspirasi warga."
      />
    ),
  },
  {
    key: "berita",
    label: "Berita",
    icon: Newspaper,
    component: () => (
      <ActivityList
        kind="news"
        title="Berita Desa"
        description="Kelola informasi dan cerita desa."
      />
    ),
  },
  {
    key: "agenda",
    label: "Agenda",
    icon: CalendarDays,
    component: () => (
      <ActivityList
        kind="events"
        title="Agenda Desa"
        description="Kelola acara dan kegiatan desa."
      />
    ),
  },
  {
    key: "galeri",
    label: "Galeri",
    icon: Images,
    component: () => (
      <ActivityList
        kind="villages"
        title="Galeri Desa"
        description="Kelola dokumentasi foto kegiatan desa."
      />
    ),
  },
  { key: "staf", label: "Staf Desa", icon: Users, component: ProfileShortcut },
  { key: "pengaturan", label: "Pengaturan", icon: Settings, component: ProfileShortcut },
  { key: "notifikasi", label: "Notifikasi", icon: Bell, component: NotificationsPage },
];
