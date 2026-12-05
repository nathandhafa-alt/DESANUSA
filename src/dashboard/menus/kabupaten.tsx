import { Bell, Building2, Handshake, LayoutDashboard, MapPinned, Store } from "lucide-react";
import { AdminOverview } from "@/components/dashboard/AdminOverview";
import { DatabaseCrudPage } from "@/components/dashboard/DatabaseCrudPage";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import {
  opportunityCrud,
  tourismCrud,
  umkmCrud,
  villageDirectoryCrud,
} from "@/dashboard/adminCrud";
import type { MenuItem } from "../types";

export const menu: MenuItem[] = [
  { key: "ringkasan", label: "Ringkasan", icon: LayoutDashboard, component: AdminOverview },
  {
    key: "desa",
    label: "Direktori Desa",
    icon: Building2,
    component: () => <DatabaseCrudPage config={villageDirectoryCrud} />,
  },
  {
    key: "wisata",
    label: "Pemantauan Wisata",
    icon: MapPinned,
    component: () => <DatabaseCrudPage config={tourismCrud} />,
  },
  {
    key: "umkm",
    label: "Pemantauan UMKM",
    icon: Store,
    component: () => <DatabaseCrudPage config={umkmCrud} />,
  },
  {
    key: "investasi",
    label: "Pemantauan Investasi",
    icon: Handshake,
    component: () => <DatabaseCrudPage config={opportunityCrud} />,
  },
  { key: "notifikasi", label: "Notifikasi", icon: Bell, component: NotificationsPage },
];
