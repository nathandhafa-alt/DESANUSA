import { Link } from "@tanstack/react-router";
import { Menu, Search, X } from "lucide-react";
import { useState } from "react";
import { NotificationDropdown, ProfileDropdown } from "./Dropdowns";
import { GlobalSearch } from "./GlobalSearch";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useScrolled } from "@/hooks/use-data";
import { cn } from "@/lib/utils";

export const MAIN_LINKS = [
  { to: "/", label: "Beranda" },
  { to: "/desa", label: "Jelajahi Desa" },
  { to: "/wisata", label: "Wisata" },
  { to: "/umkm", label: "UMKM" },
  { to: "/potensi", label: "Potensi Desa" },
  { to: "/investasi", label: "Investasi" },
  { to: "/berita", label: "Berita" },
  { to: "/tentang", label: "Tentang Kami" },
] as const;

/** `overlay` lets the bar float transparently over a hero photo until the page scrolls. */
export function MainNavbar({ overlay = false }: { overlay?: boolean }) {
  const scrolled = useScrolled();
  const { user } = useAuth();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const floating = overlay && !scrolled && !menu;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-500",
        floating ? "text-on-image" : "border-b border-border bg-background/90 text-foreground backdrop-blur-xl",
      )}
    >
      <div className="container-page flex h-18 items-center justify-between gap-4 py-4">
        <Link to="/" aria-label="DESANUSA — beranda" className={cn(!floating && "text-primary")}>
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Navigasi utama">
          {MAIN_LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              className="rounded-full px-3.5 py-2 text-sm font-medium opacity-80 transition hover:opacity-100"
              activeProps={{ className: cn("!opacity-100", floating ? "bg-on-image/15" : "bg-secondary text-primary") }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setSearch(true)} aria-label="Cari" className="flex size-10 items-center justify-center rounded-full transition hover:bg-current/10">
            <Search className="size-5" />
          </button>
          <NotificationDropdown />
          {user ? (
            <ProfileDropdown />
          ) : (
            <Button asChild variant={floating ? "hero" : "default"} size="sm" className="ml-1 hidden sm:inline-flex">
              <Link to="/masuk">Masuk</Link>
            </Button>
          )}
          <button type="button" onClick={() => setMenu((m) => !m)} aria-label={menu ? "Tutup menu" : "Buka menu"} aria-expanded={menu} className="flex size-10 items-center justify-center rounded-full transition hover:bg-current/10 xl:hidden">
            {menu ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {menu && (
        <nav className="border-t border-border bg-background xl:hidden" aria-label="Navigasi seluler">
          <div className="container-page flex flex-col py-4">
            {MAIN_LINKS.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setMenu(false)} activeOptions={{ exact: l.to === "/" }} className="rounded-xl px-3 py-3 text-base font-medium text-foreground" activeProps={{ className: "bg-secondary text-primary" }}>
                {l.label}
              </Link>
            ))}
            {!user && (
              <Button asChild className="mt-3">
                <Link to="/masuk" onClick={() => setMenu(false)}>Masuk / Daftar</Link>
              </Button>
            )}
          </div>
        </nav>
      )}
      <GlobalSearch open={search} onOpenChange={setSearch} />
    </header>
  );
}
