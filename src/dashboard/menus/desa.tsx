import {
  Bell,
  Briefcase,
  CalendarDays,
  Building2,
  ClipboardCheck,
  Handshake,
  LayoutDashboard,
  MapPinned,
  Newspaper,
  Sprout,
  Store,
  Users,
} from "lucide-react";
import { AdminOverview } from "@/components/dashboard/AdminOverview";
import { DatabaseCrudPage } from "@/components/dashboard/DatabaseCrudPage";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import { InvestmentProposalReviewPage } from "@/components/dashboard/InvestmentProposalReviewPage";
import { PartnershipMeetingsPage } from "@/components/dashboard/PartnershipMeetingsPage";
import { PartnershipProjectsPage } from "@/components/dashboard/PartnershipProjectsPage";
import {
  newsCrud,
  opportunityCrud,
  potentialCrud,
  tourismCrud,
  umkmCrud,
  villageProfileCrud,
  villageStaffCrud,
} from "@/dashboard/adminCrud";
import type { MenuItem } from "../types";

export const menu: MenuItem[] = [
  { key: "ringkasan", label: "Ringkasan", icon: LayoutDashboard, component: AdminOverview },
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
  { key: "notifikasi", label: "Notifikasi", icon: Bell, component: NotificationsPage },
];
