import { LayoutDashboard, Bell, UserRound, Search, FileText, MessageSquare, CalendarDays, Briefcase } from "lucide-react";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import { InvestmentSubmissionsPage } from "@/components/dashboard/InvestmentSubmissionsPage";
import { ProfileShortcut, RoleOverview, ActivityList } from "@/components/dashboard/RolePages";
import type { MenuItem } from "../types";

export const menu: MenuItem[] = [
  { key: "ringkasan", label: "Ringkasan", icon: LayoutDashboard, component: RoleOverview },
  { key: "profil", label: "Profil Mitra", icon: UserRound, component: ProfileShortcut },
  { key: "peluang", label: "Jelajahi Peluang", icon: Search, component: () => <ActivityList kind="opportunities" title="Peluang Kemitraan" description="Temukan peluang kerja sama dari desa." /> },
  { key: "pengajuan", label: "Proposal Saya", icon: FileText, component: InvestmentSubmissionsPage },
  { key: "komunikasi", label: "Komunikasi", icon: MessageSquare, component: () => <ActivityList kind="proposals" title="Ruang Komunikasi" description="Percakapan terhubung ke proposal yang Anda ajukan." /> },
  { key: "pertemuan", label: "Jadwal Pertemuan", icon: CalendarDays, component: () => <ActivityList kind="projects" title="Pertemuan & Proyek" description="Pantau jadwal dan progres kolaborasi." /> },
  { key: "proyek", label: "Proyek Kemitraan", icon: Briefcase, component: () => <ActivityList kind="projects" title="Proyek Kemitraan" description="Pantau capaian dan milestone kerja sama." /> },
  { key: "notifikasi", label: "Notifikasi", icon: Bell, component: NotificationsPage },
];
