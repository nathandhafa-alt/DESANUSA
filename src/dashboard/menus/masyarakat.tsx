import { LayoutDashboard, Bell, UserRound, Megaphone, ClipboardList, MapPin } from "lucide-react";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import { ProfileShortcut, ReportForm, RoleOverview, ActivityList } from "@/components/dashboard/RolePages";
import type { MenuItem } from "../types";

export const menu: MenuItem[] = [
  { key: "ringkasan", label: "Ringkasan", icon: LayoutDashboard, component: RoleOverview },
  { key: "profil", label: "Profil Saya", icon: UserRound, component: ProfileShortcut },
  { key: "laporan", label: "Kirim Pengaduan", icon: Megaphone, component: ReportForm },
  { key: "aspirasi", label: "Riwayat Aspirasi", icon: ClipboardList, component: () => <ActivityList kind="reports" title="Aspirasi Saya" description="Pantau laporan dan aspirasi yang telah dikirim." /> },
  { key: "pelacakan", label: "Status Tracking", icon: MapPin, component: () => <ActivityList kind="reports" title="Status Laporan" description="Lacak perkembangan laporan warga." /> },
  { key: "notifikasi", label: "Notifikasi", icon: Bell, component: NotificationsPage },
];
