import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { NotificationDropdown, ProfileDropdown } from "./Dropdowns";
import { useAuth } from "@/hooks/use-auth";
import { useScrolled } from "@/hooks/use-data";
import { cn } from "@/lib/utils";
import { formatRegencyName } from "@/utils/format";
import type { Village } from "@/types";

export const VILLAGE_LINKS = [
  { to: "/desa/$slug", label: "Beranda Desa" },
  { to: "/desa/$slug/profil", label: "Profil" },
  { to: "/desa/$slug/potensi", label: "Potensi" },
  { to: "/desa/$slug/wisata", label: "Wisata" },
  { to: "/desa/$slug/umkm", label: "UMKM" },
  { to: "/desa/$slug/investasi", label: "Investasi" },
  { to: "/desa/$slug/berita", label: "Berita" },
  { to: "/desa/$slug/kontak", label: "Kontak" },
] as const;

export function VillageNavbar({ village }: { village: Village }) {
  const scrolled = useScrolled();
  const { user } = useAuth();
  const solid = scrolled;
  const short = village.name.replace(/^Desa\s+/, "");

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 text-foreground transition-all duration-500",
        solid ? "border-b border-border bg-background/85 backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <div className="container-page flex h-18 items-center justify-between gap-4 py-4">
        <Link
          to="/desa/$slug"
          params={{ slug: village.slug }}
          className="flex items-center gap-3"
          aria-label={`${village.name} — beranda desa`}
        >
          <span className="display flex size-10 items-center justify-center rounded-full border border-gold text-lg text-gold">
            {short[0]}
          </span>
          <span className="leading-tight">
            <span className="display block text-xl">{short}</span>
            <span className="block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              {formatRegencyName(village.regency)}
            </span>
          </span>
        </Link>
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Navigasi desa">
          {VILLAGE_LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              params={{ slug: village.slug }}
              activeOptions={{ exact: l.to === "/desa/$slug" }}
              className="relative px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground transition hover:text-foreground"
              activeProps={{ className: "!text-gold" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          {user && <NotificationDropdown />}
          {user && <ProfileDropdown />}
          <Link
            to="/"
            className="ml-1 hidden items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition hover:border-gold hover:text-gold sm:inline-flex"
          >
            <ArrowLeft className="size-3.5" /> DESANUSA
          </Link>
        </div>
      </div>
    </header>
  );
}
