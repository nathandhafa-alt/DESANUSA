import {
  Home,
  Mail,
  MapPin,
  Newspaper,
  Sparkles,
  Store,
  TrendingUp,
  UserRound,
} from "lucide-react";

export const VILLAGE_HOME_LINK = {
  to: "/desa/$slug",
  label: "Beranda Desa",
  icon: Home,
  scope: "village",
} as const;

export const VILLAGE_SHORTCUTS = [
  { to: "/desa/$slug/profil", label: "Profil", icon: UserRound, scope: "village" },
  { to: "/desa/$slug/wisata", label: "Wisata", icon: MapPin, scope: "village" },
  { to: "/desa/$slug/umkm", label: "UMKM", icon: Store, scope: "village" },
  { to: "/desa/$slug/potensi", label: "Potensi", icon: Sparkles, scope: "village" },
  { to: "/desa/$slug/investasi", label: "Investasi", icon: TrendingUp, scope: "village" },
  { to: "/desa/$slug/berita", label: "Berita", icon: Newspaper, scope: "village" },
] as const;

export const VILLAGE_MOBILE_LINKS = [VILLAGE_HOME_LINK, ...VILLAGE_SHORTCUTS] as const;

export const VILLAGE_LINKS = [
  VILLAGE_HOME_LINK,
  VILLAGE_SHORTCUTS[0],
  VILLAGE_SHORTCUTS[3],
  VILLAGE_SHORTCUTS[1],
  VILLAGE_SHORTCUTS[2],
  VILLAGE_SHORTCUTS[4],
  VILLAGE_SHORTCUTS[5],
  { to: "/desa/$slug/kontak", label: "Kontak", icon: Mail, scope: "village" },
] as const;
