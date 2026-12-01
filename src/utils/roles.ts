import type { Role } from "@/types";

export const ROLE_LABEL: Record<Role, string> = {
  masyarakat: "Masyarakat",
  umkm: "Pemilik UMKM",
  mitra: "Investor / Mitra",
  desa: "Perangkat Desa",
  kecamatan: "Admin Kecamatan",
  kabupaten: "Admin Kabupaten/Kota",
  provinsi: "Admin Provinsi",
  super: "Super Admin",
};

/** Account types a visitor can pick when registering. Administrative roles are provisioned by the platform. */
export const PUBLIC_ROLES: { role: Role; label: string; description: string }[] = [
  { role: "umkm", label: "Pemilik UMKM", description: "Kelola profil usaha dan katalog produk Anda." },
  { role: "mitra", label: "Investor / Mitra", description: "Temukan peluang, ajukan proposal, dan berdiskusi dengan desa." },
];
