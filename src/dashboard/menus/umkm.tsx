import { LayoutDashboard, Bell, Store, Package, ChartNoAxesColumnIncreasing, UserRound } from "lucide-react";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import { ProfileShortcut, RoleOverview, ActivityList } from "@/components/dashboard/RolePages";
import type { MenuItem } from "../types";

export const menu: MenuItem[] = [
  { key: "ringkasan", label: "Ringkasan", icon: LayoutDashboard, component: RoleOverview },
  { key: "profil-usaha", label: "Profil Usaha", icon: Store, component: ProfileShortcut },
  { key: "produk", label: "Kelola Produk", icon: Package, component: () => <ActivityList kind="umkm" title="Produk & Usaha" description="Kelola katalog dan profil usaha UMKM." /> },
  { key: "statistik", label: "Statistik Usaha", icon: ChartNoAxesColumnIncreasing, component: RoleOverview },
  { key: "notifikasi", label: "Notifikasi", icon: Bell, component: NotificationsPage },
];
