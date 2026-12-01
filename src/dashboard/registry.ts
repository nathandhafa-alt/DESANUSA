import type { MenuItem } from "./types";
import { menu as desa } from "./menus/desa";
import { menu as kabupaten } from "./menus/kabupaten";
import { menu as kecamatan } from "./menus/kecamatan";
import { menu as masyarakat } from "./menus/masyarakat";
import { menu as mitra } from "./menus/mitra";
import { menu as provinsi } from "./menus/provinsi";
import { menu as superAdmin } from "./menus/super";
import { menu as umkm } from "./menus/umkm";
import type { Role } from "@/types";

/** Role-based navigation: each role has its own set of dashboard pages. */
export const MENUS: Record<Role, MenuItem[]> = {
  masyarakat, umkm, mitra, desa, kecamatan, kabupaten, provinsi, super: superAdmin,
};

export function findPage(role: Role, key: string): MenuItem | undefined {
  return MENUS[role].find((m) => m.key === key);
}
