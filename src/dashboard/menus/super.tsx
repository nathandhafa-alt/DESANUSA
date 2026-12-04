import {
  LayoutDashboard,
  Bell,
  Users,
  ShieldCheck,
  Map,
  Building2,
  MapPinned,
  MapPin,
  Tags,
  Settings,
  ScrollText,
} from "lucide-react";
import { NotificationsPage } from "@/components/dashboard/NotificationsPage";
import { CrudDetail, CrudPage, type CrudConfig } from "@/components/dashboard/Crud";
import { RoleOverview, ActivityList, ProfileShortcut } from "@/components/dashboard/RolePages";
import { db } from "@/services/store";
import type { Tourism, User } from "@/types";
import type { MenuItem } from "../types";

const destinationConfig: CrudConfig<"tourism"> = {
  collection: "tourism",
  page: "destinasi",
  title: "Destinasi Wisata",
  description: "Kelola destinasi wisata yang tampil di platform DESANUSA.",
  singular: "destinasi",
  idPrefix: "w",
  defaults: ({ db: state }) => {
    const village = state.villages[0];
    return {
      villageId: village?.id ?? "",
      gallery: [],
      facilities: [],
      lat: village?.lat ?? 0,
      lng: village?.lng ?? 0,
      featured: false,
    };
  },
  fields: ({ db: state }) => [
    { name: "name", label: "Nama destinasi", required: true },
    {
      name: "villageId",
      label: "Desa",
      type: "select",
      options: state.villages.map((village) => ({ value: village.id, label: village.name })),
      required: true,
    },
    {
      name: "category",
      label: "Kategori",
      type: "select",
      options: state.categories
        .filter((category) => category.group === "Wisata")
        .map((category) => category.name),
      required: true,
    },
    { name: "description", label: "Deskripsi", type: "textarea", required: true },
    { name: "image", label: "Foto utama", type: "image", required: true },
    { name: "gallery", label: "Galeri foto", type: "list", help: "Gunakan nama foto dari pustaka, satu per baris." },
    { name: "hours", label: "Jam operasional", placeholder: "Setiap hari, 08.00–17.00 WIB" },
    { name: "ticket", label: "Harga tiket", placeholder: "Gratis atau harga tiket" },
    { name: "facilities", label: "Fasilitas", type: "list" },
    { name: "accessibility", label: "Aksesibilitas", type: "textarea" },
    { name: "lat", label: "Latitude", type: "number", min: -90 },
    { name: "lng", label: "Longitude", type: "number", min: -180 },
    { name: "featured", label: "Tampilkan sebagai unggulan", type: "switch" },
  ],
  columns: [
    {
      key: "name",
      label: "Destinasi",
      render: (row: Tourism) => (
        <div>
          <p className="font-semibold">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.category}</p>
        </div>
      ),
    },
    {
      key: "village",
      label: "Desa",
      render: (row: Tourism) => db.find("villages", row.villageId)?.name ?? "Desa tidak ditemukan",
    },
    {
      key: "ticket",
      label: "Tiket",
      render: (row: Tourism) => row.ticket || "—",
    },
  ],
  searchText: (row) => `${row.name} ${row.category} ${row.villageId}`,
};

const villageAccountConfig: CrudConfig<"users"> = {
  collection: "users",
  page: "akun-desa",
  title: "Akun Desa",
  description: "Buat dan kelola akun perangkat desa serta aksesnya ke desa terkait.",
  singular: "akun desa",
  idPrefix: "usr",
  scope: (user: User) => user.role === "desa",
  defaults: () => ({ role: "desa", active: true }),
  fields: ({ db: state }) => [
    { name: "name", label: "Nama lengkap", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    {
      name: "password",
      label: "Kata sandi awal",
      type: "password",
      required: true,
      help: "Saat mengedit, isi hanya jika ingin mengganti kata sandi.",
    },
    { name: "phone", label: "Nomor telepon", required: true },
    {
      name: "villageId",
      label: "Desa",
      type: "select",
      options: state.villages.map((village) => ({ value: village.id, label: village.name })),
      required: true,
    },
    { name: "org", label: "Instansi", placeholder: "Pemerintah Desa ..." },
    { name: "active", label: "Akun aktif", type: "switch" },
  ],
  validate: (values, { db: state }, item) => {
    const email = String(values.email ?? "").trim().toLowerCase();
    const duplicate = state.users.some(
      (user) => user.id !== item?.id && user.email.trim().toLowerCase() === email,
    );
    return duplicate ? "Email sudah digunakan akun lain." : undefined;
  },
  columns: [
    {
      key: "name",
      label: "Pengguna",
      render: (row: User) => (
        <div>
          <p className="font-semibold">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.email}</p>
        </div>
      ),
    },
    {
      key: "village",
      label: "Desa",
      render: (row: User) =>
        (row.villageId && db.find("villages", row.villageId)?.name) || "Belum ditautkan",
    },
    {
      key: "active",
      label: "Status",
      render: (row: User) => (row.active ? "Aktif" : "Nonaktif"),
    },
  ],
  searchText: (row) => `${row.name} ${row.email} ${row.villageId ?? ""}`,
};

export const menu: MenuItem[] = [
  { key: "ringkasan", label: "Ringkasan Global", icon: LayoutDashboard, component: RoleOverview },
  {
    key: "destinasi",
    label: "Manajemen Destinasi",
    icon: MapPin,
    component: () => <CrudPage config={destinationConfig} />,
    detail: ({ id }) => <CrudDetail config={destinationConfig} id={id} />,
  },
  {
    key: "akun-desa",
    label: "Akun Desa",
    icon: Users,
    component: () => <CrudPage config={villageAccountConfig} />,
    detail: ({ id }) => <CrudDetail config={villageAccountConfig} id={id} />,
  },
  {
    key: "pengguna",
    label: "Manajemen Pengguna",
    icon: Users,
    component: () => (
      <ActivityList
        kind="users"
        title="Pengguna"
        description="Kelola pengguna dan status akun platform."
      />
    ),
  },
  { key: "peran", label: "Peran & Izin", icon: ShieldCheck, component: ProfileShortcut },
  {
    key: "provinsi",
    label: "Provinsi",
    icon: Map,
    component: () => (
      <ActivityList kind="villages" title="Provinsi" description="Data wilayah tingkat provinsi." />
    ),
  },
  {
    key: "kabupaten",
    label: "Kabupaten",
    icon: Building2,
    component: () => (
      <ActivityList
        kind="villages"
        title="Kabupaten"
        description="Kelola data kabupaten dan kota."
      />
    ),
  },
  {
    key: "kecamatan",
    label: "Kecamatan",
    icon: MapPinned,
    component: () => (
      <ActivityList
        kind="villages"
        title="Kecamatan"
        description="Kelola wilayah kecamatan dan cakupannya."
      />
    ),
  },
  {
    key: "desa",
    label: "Manajemen Desa",
    icon: Building2,
    component: () => (
      <ActivityList kind="villages" title="Desa" description="Kelola profil dan status desa." />
    ),
  },
  {
    key: "kategori",
    label: "Kategori Konten",
    icon: Tags,
    component: () => (
      <ActivityList
        kind="news"
        title="Kategori"
        description="Kelola kategori berita, wisata, UMKM, dan potensi."
      />
    ),
  },
  { key: "pengaturan", label: "Pengaturan Platform", icon: Settings, component: ProfileShortcut },
  {
    key: "audit",
    label: "Log Audit",
    icon: ScrollText,
    component: () => (
      <ActivityList
        kind="users"
        title="Log Audit"
        description="Riwayat aktivitas administrasi akun dan data."
      />
    ),
  },
  { key: "notifikasi", label: "Notifikasi", icon: Bell, component: NotificationsPage },
];
