import {
  LayoutDashboard,
  Bell,
  Users,
  Building2,
  MapPin,
  Handshake,
  Newspaper,
  ScrollText,
  Sprout,
  Store,
  ClipboardCheck,
  CalendarDays,
  Briefcase,
} from "lucide-react";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import { AdminOverview } from "@/components/dashboard/AdminOverview";
import { DatabaseCrudPage } from "@/components/dashboard/DatabaseCrudPage";
import { AdminContentReviewPage } from "@/components/dashboard/AdminContentReviewPage";
import { InvestmentProposalReviewPage } from "@/components/dashboard/InvestmentProposalReviewPage";
import { PartnershipMeetingsPage } from "@/components/dashboard/PartnershipMeetingsPage";
import { PartnershipProjectsPage } from "@/components/dashboard/PartnershipProjectsPage";
import {
  villageAccountCrud,
  villageMasterCrud,
  villageProfileCrud,
  tourismCrud,
  potentialCrud,
  opportunityCrud,
  umkmCrud,
  newsCrud,
  villageStaffCrud,
  userCrud,
  auditLogCrud,
} from "@/dashboard/adminCrud";
import type { MenuItem } from "../types";

export const menu: MenuItem[] = [
  {
    key: "ringkasan",
    label: "Ringkasan Global",
    icon: LayoutDashboard,
    component: () => <AdminOverview title="Ringkasan Global" />,
  },
  {
    key: "desa",
    label: "Manajemen Desa",
    icon: Building2,
    component: () => <DatabaseCrudPage config={villageMasterCrud} />,
  },
  {
    key: "profil-desa",
    label: "Profil Desa",
    icon: Building2,
    component: () => <DatabaseCrudPage config={villageProfileCrud} />,
  },
  {
    key: "potensi",
    label: "Potensi Desa",
    icon: Sprout,
    component: () => <DatabaseCrudPage config={potentialCrud} />,
  },
  {
    key: "destinasi",
    label: "Manajemen Destinasi",
    icon: MapPin,
    component: () => <DatabaseCrudPage config={tourismCrud} />,
  },
  {
    key: "umkm",
    label: "UMKM",
    icon: Store,
    component: () => <DatabaseCrudPage config={umkmCrud} />,
  },
  {
    key: "peluang",
    label: "Peluang Investasi",
    icon: Handshake,
    component: () => <DatabaseCrudPage config={opportunityCrud} />,
  },
  {
    key: "kemitraan",
    label: "Proposal Kemitraan",
    icon: ClipboardCheck,
    component: InvestmentProposalReviewPage,
  },
  {
    key: "pertemuan",
    label: "Jadwal Pertemuan",
    icon: CalendarDays,
    component: PartnershipMeetingsPage,
  },
  {
    key: "proyek",
    label: "Proyek Kemitraan",
    icon: Briefcase,
    component: PartnershipProjectsPage,
  },
  {
    key: "berita",
    label: "Berita Desa",
    icon: Newspaper,
    component: () => <DatabaseCrudPage config={newsCrud} />,
  },
  {
    key: "staf",
    label: "Staf Desa",
    icon: Users,
    component: () => <DatabaseCrudPage config={villageStaffCrud} />,
  },
  {
    key: "akun-desa",
    label: "Akun Desa",
    icon: Users,
    component: () => <DatabaseCrudPage config={villageAccountCrud} />,
  },
  {
    key: "pengguna",
    label: "Manajemen Pengguna",
    icon: Users,
    component: () => <DatabaseCrudPage config={userCrud} />,
  },
  {
    key: "persetujuan-konten",
    label: "Persetujuan Konten",
    icon: ClipboardCheck,
    component: AdminContentReviewPage,
  },
  {
    key: "audit",
    label: "Log Audit",
    icon: ScrollText,
    component: () => <DatabaseCrudPage config={auditLogCrud} />,
  },
  { key: "notifikasi", label: "Notifikasi", icon: Bell, component: NotificationsPage },
];
