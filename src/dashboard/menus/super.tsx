import {
  LayoutDashboard,
  Bell,
  Users,
  Building2,
  MapPin,
  ScrollText,
  ClipboardCheck,
} from "lucide-react";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import { AdminOverview } from "@/components/dashboard/AdminOverview";
import { DatabaseCrudPage } from "@/components/dashboard/DatabaseCrudPage";
import { AdminContentReviewPage } from "@/components/dashboard/AdminContentReviewPage";
import {
  villageAccountCrud,
  villageMasterCrud,
  tourismCrud,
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
    key: "destinasi",
    label: "Manajemen Destinasi",
    icon: MapPin,
    component: () => <DatabaseCrudPage config={tourismCrud} />,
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
