import { Link, useRouterState } from "@tanstack/react-router";
import { Compass, Home, Info, MapPin, Newspaper, Sparkles, Store, TrendingUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useScrolled } from "@/hooks/use-data";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", label: "Beranda", icon: Home },
  { to: "/desa", label: "Jelajahi Desa", icon: Compass },
  { to: "/wisata", label: "Wisata", icon: MapPin },
  { to: "/umkm", label: "UMKM", icon: Store },
  { to: "/potensi", label: "Potensi Desa", icon: Sparkles },
  { to: "/investasi", label: "Investasi", icon: TrendingUp },
  { to: "/berita", label: "Berita", icon: Newspaper },
  { to: "/tentang", label: "Tentang Kami", icon: Info },
] as const;

export function MobileBottomNav({ overlay = false }: { overlay?: boolean }) {
  const scrolled = useScrolled();
  const floating = overlay && !scrolled;
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const activePage =
    NAV_ITEMS.find(({ to }) =>
      to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`),
    ) ?? NAV_ITEMS[0];
  const ActiveIcon = activePage.icon;

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <nav
      aria-label="Navigasi bawah seluler"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !menuOpen) return;
        event.preventDefault();
        setMenuOpen(false);
        toggleRef.current?.focus();
      }}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 transition-all duration-500 xl:hidden",
        floating
          ? "border-t border-transparent bg-transparent text-white shadow-none"
          : "border-t border-[#e6e2da] bg-[#fef8f3] text-[#1d1b18] shadow-[0_-2px_10px_rgba(29,27,24,0.04)]",
      )}
    >
      <div className="relative mx-auto flex h-[calc(68px_+_env(safe-area-inset-bottom))] w-full max-w-lg items-center justify-center px-6 pb-[env(safe-area-inset-bottom)]">
        <span
          className={cn(
            "absolute inset-0 flex items-center justify-center text-sm font-bold leading-[1.2] tracking-[0.01em] transition-[opacity,transform] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
            menuOpen
              ? "pointer-events-none -translate-x-[18px] opacity-0"
              : "translate-x-0 opacity-100",
            floating ? "text-white" : "text-[#164a32]",
          )}
        >
          {activePage.label}
        </span>

        <div
          id="mobile-navigation-tray"
          role="group"
          aria-label="Menu Desanusa"
          aria-hidden={!menuOpen}
          className={cn(
            "absolute left-3 right-[88px] top-1/2 grid h-12 -translate-y-1/2 grid-cols-7 items-center rounded-full border border-[#e2ddd4] bg-[#fef8f3] px-1.5 shadow-[0_4px_14px_rgba(29,27,24,0.08)] transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
            menuOpen
              ? "pointer-events-auto translate-x-0 scale-100 opacity-100"
              : "pointer-events-none translate-x-[14px] scale-[0.94] opacity-0",
          )}
        >
          {NAV_ITEMS.filter((item) => item.to !== activePage.to).map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                title={item.label}
                aria-label={item.label}
                tabIndex={menuOpen ? undefined : -1}
                onClick={() => {
                  setMenuOpen(false);
                  toggleRef.current?.focus();
                }}
                className="mx-auto flex aspect-square w-full max-w-9 items-center justify-center rounded-full text-[#5c574d] transition-[background-color,color,transform] duration-150 hover:-translate-y-px hover:bg-white hover:text-[#164a32] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164a32]"
              >
                <Icon className="size-[18px]" aria-hidden="true" />
              </Link>
            );
          })}
        </div>

        <button
          ref={toggleRef}
          type="button"
          aria-label={`${activePage.label} — ${menuOpen ? "tutup" : "buka"} menu navigasi`}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation-tray"
          onClick={() => setMenuOpen((open) => !open)}
          className="absolute right-5 top-1 z-10 flex size-[60px] items-center justify-center rounded-full border-[3px] border-white bg-[#164a32] text-white shadow-[0_4px_12px_rgba(22,74,50,0.24),0_1px_3px_rgba(0,0,0,0.08)] transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-[#1d5c3f] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164a32] focus-visible:ring-offset-2"
        >
          <ActiveIcon
            className={cn(
              "size-7 transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
              menuOpen && "rotate-[360deg]",
            )}
            aria-hidden="true"
          />
        </button>
      </div>
    </nav>
  );
}
