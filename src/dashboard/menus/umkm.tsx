import { LayoutDashboard, Bell, Store, Package, ChartNoAxesColumnIncreasing } from "lucide-react";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import { DatabaseCrudPage } from "@/components/dashboard/DatabaseCrudPage";
import { ProfileShortcut, RoleOverview } from "@/components/dashboard/RolePages";
import { productCrud, umkmCrud } from "@/dashboard/adminCrud";
import type { MenuItem } from "../types";

export const menu: MenuItem[] = [
  { key: "ringkasan", label: "Ringkasan", icon: LayoutDashboard, component: RoleOverview },
  { key: "profil-usaha", label: "Profil Usaha", icon: Store, component: ProfileShortcut },
  { key: "umkm", label: "Daftarkan UMKM", icon: Store, component: () => <DatabaseCrudPage config={umkmCrud} /> },
  { key: "produk", label: "Kelola Dagangan", icon: Package, component: () => <DatabaseCrudPage config={productCrud} /> },
  { key: "statistik", label: "Statistik Usaha", icon: ChartNoAxesColumnIncreasing, component: RoleOverview },
  { key: "notifikasi", label: "Notifikasi", icon: Bell, component: NotificationsPage },
];
