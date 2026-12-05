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
  {
    role: "umkm",
    label: "Pemilik UMKM",
    description: "Kelola profil usaha dan katalog produk Anda.",
  },
  {
    role: "mitra",
    label: "Investor / Mitra",
    description: "Temukan peluang, ajukan proposal, dan berdiskusi dengan desa.",
  },
];

const API_ROLE_MAP: Record<string, Role> = {
  // Nama role dari database / API Laravel
  village_admin: "desa",
  village_staff: "desa",
  "admin desa": "desa",
  "staf desa": "desa",
  district_admin: "kecamatan",
  "admin kecamatan": "kecamatan",
  regency_admin: "kabupaten",
  "admin kabupaten/kota": "kabupaten",
  province_admin: "provinsi",
  "admin provinsi": "provinsi",
  super_admin: "super",
  "super admin": "super",
  umkm_owner: "umkm",
  "pemilik umkm": "umkm",
  investor_partner: "mitra",
  "investor/mitra": "mitra",
  tourist: "masyarakat",
  wisatawan: "masyarakat",

  // Fallback jika sudah memakai nama role frontend
  desa: "desa",
  kecamatan: "kecamatan",
  kabupaten: "kabupaten",
  provinsi: "provinsi",
  super: "super",
  umkm: "umkm",
  mitra: "mitra",
  masyarakat: "masyarakat",
};

export function mapApiRoleToAppRole(
  rawRole?: string | null,
  rawRoles?: Array<string | { name?: string; slug?: string }> | null,
): Role | null {
  const candidates: string[] = [];

  if (typeof rawRole === "string" && rawRole.trim()) {
    candidates.push(rawRole.trim());
  }

  if (Array.isArray(rawRoles)) {
    for (const item of rawRoles) {
      if (typeof item === "string" && item.trim()) {
        candidates.push(item.trim());
      } else if (item && typeof item === "object") {
        const name = item.name ?? item.slug;
        if (typeof name === "string" && name.trim()) {
          candidates.push(name.trim());
        }
      }
    }
  }

  for (const candidate of candidates) {
    const normalized = candidate.toLowerCase();
    if (normalized in API_ROLE_MAP) {
      return API_ROLE_MAP[normalized];
    }
  }

  return null;
}
