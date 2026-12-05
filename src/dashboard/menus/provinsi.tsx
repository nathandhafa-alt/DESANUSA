import {
  Bell,
  Building2,
  ClipboardCheck,
  Handshake,
  LayoutDashboard,
  MapPinned,
  Newspaper,
  Sprout,
  Store,
} from "lucide-react";
import { AdminContentReviewPage } from "@/components/dashboard/AdminContentReviewPage";
import { AdminOverview } from "@/components/dashboard/AdminOverview";
import { DatabaseCrudPage } from "@/components/dashboard/DatabaseCrudPage";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import {
  newsCrud,
  opportunityCrud,
  potentialCrud,
  tourismCrud,
  umkmCrud,
  villageDirectoryCrud,
} from "@/dashboard/adminCrud";
import type { MenuItem } from "../types";

export const menu: MenuItem[] = [
  {
    key: "ringkasan",
    label: "Ringkasan Provinsi",
    icon: LayoutDashboard,
    component: AdminOverview,
  },
  {
    key: "desa",
    label: "Direktori Desa",
    icon: Building2,
    component: () => <DatabaseCrudPage config={villageDirectoryCrud} />,
  },
  {
    key: "persetujuan-konten",
    label: "Persetujuan Konten",
    icon: ClipboardCheck,
    component: AdminContentReviewPage,
  },
  {
    key: "potensi",
    label: "Potensi Desa",
    icon: Sprout,
    component: () => <DatabaseCrudPage config={potentialCrud} />,
  },
  {
    key: "wisata",
    label: "Destinasi Wisata",
    icon: MapPinned,
    component: () => <DatabaseCrudPage config={tourismCrud} />,
  },
  {
    key: "umkm",
    label: "UMKM",
    icon: Store,
    component: () => <DatabaseCrudPage config={umkmCrud} />,
  },
  {
    key: "investasi",
    label: "Peluang Investasi",
    icon: Handshake,
    component: () => <DatabaseCrudPage config={opportunityCrud} />,
  },
  {
    key: "berita",
    label: "Berita Desa",
    icon: Newspaper,
    component: () => <DatabaseCrudPage config={newsCrud} />,
  },
  { key: "notifikasi", label: "Notifikasi", icon: Bell, component: NotificationsPage },
];
