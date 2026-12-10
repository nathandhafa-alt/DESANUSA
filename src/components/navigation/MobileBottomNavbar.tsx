import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Compass, Home, Info, MapPin, Newspaper, Sparkles, Store, TrendingUp } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useScrolled } from "@/hooks/use-data";
import { cn } from "@/lib/utils";
import { VILLAGE_MOBILE_LINKS } from "./village-links";

const NAV_ITEMS = [
  { to: "/", label: "Beranda", icon: Home, scope: "main" },
  { to: "/desa", label: "Jelajahi Desa", icon: Compass, scope: "main" },
  { to: "/wisata", label: "Wisata", icon: MapPin, scope: "main" },
  { to: "/umkm", label: "UMKM", icon: Store, scope: "main" },
  { to: "/potensi", label: "Potensi Desa", icon: Sparkles, scope: "main" },
  { to: "/investasi", label: "Investasi", icon: TrendingUp, scope: "main" },
  { to: "/berita", label: "Berita", icon: Newspaper, scope: "main" },
  { to: "/tentang", label: "Tentang Kami", icon: Info, scope: "main" },
] as const;

const BIRDS = [
  { top: 8, width: 23, opacity: 0.58, duration: 8.6, delay: -0.8, flap: 0.36 },
  { top: 18, width: 18, opacity: 0.46, duration: 8.9, delay: -1.6, flap: 0.4 },
  { top: 29, width: 20, opacity: 0.5, duration: 8.4, delay: -2.2, flap: 0.38 },
  { top: 12, width: 24, opacity: 0.55, duration: 9.4, delay: -4.4, flap: 0.39 },
  { top: 34, width: 17, opacity: 0.42, duration: 9.1, delay: -5.2, flap: 0.43 },
  { top: 20, width: 22, opacity: 0.52, duration: 8.8, delay: -6.1, flap: 0.36 },
  { top: 10, width: 19, opacity: 0.48, duration: 8.5, delay: -7.1, flap: 0.38 },
  { top: 31, width: 16, opacity: 0.4, duration: 9.2, delay: -8.2, flap: 0.35 },
];

const LEAVES = [
  { left: "14%", width: 13, opacity: 0.48, duration: 6.2, delay: -1.1 },
  { left: "26%", width: 11, opacity: 0.38, duration: 7.4, delay: -3.5 },
  { left: "39%", width: 14, opacity: 0.5, duration: 6.8, delay: -0.4 },
  { left: "52%", width: 12, opacity: 0.42, duration: 7.1, delay: -4.2 },
  { left: "65%", width: 14, opacity: 0.48, duration: 6.5, delay: -2.3 },
  { left: "77%", width: 11, opacity: 0.4, duration: 7.6, delay: -5.1 },
  { left: "89%", width: 13, opacity: 0.46, duration: 6.9, delay: -1.8 },
];

function NavigationBackdrop() {
  return (
    <div className="mobile-nav-art" aria-hidden="true">
      {BIRDS.map((bird, index) => (
        <span
          key={`bird-${index}`}
          className="mobile-nav-bird"
          style={
            {
              top: bird.top,
              width: bird.width,
              height: Math.round(bird.width * 0.72),
              opacity: bird.opacity,
              "--fly-duration": `${bird.duration}s`,
              "--fly-delay": `${bird.delay}s`,
              "--flap-duration": `${bird.flap}s`,
            } as CSSProperties
          }
        >
          <svg viewBox="0 0 28 20" fill="currentColor">
            <path d="M5 12c4-1.8 9-1.8 14-.4 1.6.5 3 .3 4.2-.4-.9 1.6-2.4 2.4-4.4 2.3-4.6-.2-9.2.6-13.8-1.5Z" />
            <path
              className="mobile-nav-wing-back"
              d="M12 11C10 6 7 3.5 4 3c3.5 1.8 5.2 4.5 6 8Z"
              opacity="0.72"
            />
            <path
              className="mobile-nav-wing-front"
              d="M13.5 11.2C12.2 5.2 9.5 2 6 1.5c4.2 2.2 5.8 5.4 6.2 9.7Z"
            />
          </svg>
        </span>
      ))}
      {LEAVES.map((leaf, index) => (
        <span
          key={`leaf-${index}`}
          className="mobile-nav-leaf"
          style={
            {
              left: leaf.left,
              width: leaf.width,
              height: leaf.width,
              opacity: leaf.opacity,
              "--leaf-duration": `${leaf.duration}s`,
              "--leaf-delay": `${leaf.delay}s`,
            } as CSSProperties
          }
        >
          <svg viewBox="0 0 16 16" fill="currentColor">
            <path d="M13.5 2.5C8.2 2.7 4 5.8 2.8 11.2c-.2.9.6 1.7 1.5 1.5 5.4-1.2 8.5-5.4 9.2-10.2Z" />
            <path
              d="M3.5 12.5 11 5"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.5"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}

export function MobileBottomNav({
  overlay = false,
  variant = "light",
  villageSlug,
}: {
  overlay?: boolean;
  variant?: "light" | "dark";
  villageSlug?: string;
}) {
  const scrolled = useScrolled();
  const dark = variant === "dark";
  const villageMode = dark && Boolean(villageSlug);
  const floating = !dark && overlay && !scrolled;
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const navItems = villageMode ? VILLAGE_MOBILE_LINKS : NAV_ITEMS;
  const routeFor = (to: string) =>
    villageMode && villageSlug ? to.replace("$slug", villageSlug) : to;
  const activePage =
    navItems.find(({ to }) => pathname === routeFor(to)) ??
    navItems
      .filter(({ to }) => pathname.startsWith(`${routeFor(to)}/`))
      .sort((a, b) => routeFor(b.to).length - routeFor(a.to).length)[0] ??
    navItems[0];
  const ActiveIcon = activePage.icon;
  const visibleItems = navItems.filter((item) => item.to !== activePage.to);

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
        dark
          ? "border-t border-[#2e2d26] bg-[#1b1b17] text-[#f4f1ea] shadow-[0_-2px_14px_rgba(0,0,0,0.35)]"
          : floating
            ? "border-t border-transparent bg-transparent text-white shadow-none"
            : "border-t border-[#e6e2da] bg-[#fef8f3] text-[#1d1b18] shadow-[0_-2px_10px_rgba(29,27,24,0.04)]",
      )}
    >
      <div className="relative mx-auto flex h-[calc(60px_+_env(safe-area-inset-bottom))] w-full max-w-[512px] items-center justify-center overflow-hidden pb-[env(safe-area-inset-bottom)]">
        {!floating && <NavigationBackdrop />}

        <div
          id="mobile-navigation-tray"
          role="group"
          aria-label={villageMode ? "Navigasi halaman desa" : "Menu Desanusa"}
          aria-hidden={!menuOpen}
          className={cn(
            "absolute left-2.5 right-[calc(50%+35px)] top-1/2 z-10 grid h-[42px] -translate-y-1/2 grid-cols-4 items-center rounded-full border px-1.5 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
            dark
              ? "border-[#2e2d26] bg-[#141411] shadow-[0_4px_16px_rgba(0,0,0,0.45)]"
              : "border-[#e2ddd4] bg-[#fef8f3] shadow-[0_4px_14px_rgba(29,27,24,0.08)]",
            menuOpen
              ? "pointer-events-auto translate-x-0 scale-x-100 opacity-100"
              : "pointer-events-none translate-x-4 scale-x-[0.75] opacity-0",
          )}
          style={{ transformOrigin: "right center" }}
        >
          {visibleItems.slice(0, 4).map((item) => (
            <NavigationLink
              key={item.to}
              item={item}
              villageSlug={villageSlug}
              villageMode={villageMode}
              menuOpen={menuOpen}
              dark={dark}
              onSelect={() => {
                setMenuOpen(false);
                toggleRef.current?.focus();
              }}
            />
          ))}
        </div>

        <div
          id="mobile-navigation-tray-right"
          role="group"
          aria-label={villageMode ? "Navigasi halaman desa lanjutan" : "Menu Desanusa lanjutan"}
          aria-hidden={!menuOpen}
          className={cn(
            "absolute left-[calc(50%+35px)] right-2.5 top-1/2 z-10 grid h-[42px] -translate-y-1/2 grid-cols-3 items-center rounded-full border px-1.5 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
            dark
              ? "border-[#2e2d26] bg-[#141411] shadow-[0_4px_16px_rgba(0,0,0,0.45)]"
              : "border-[#e2ddd4] bg-[#fef8f3] shadow-[0_4px_14px_rgba(29,27,24,0.08)]",
            menuOpen
              ? "pointer-events-auto translate-x-0 scale-x-100 opacity-100"
              : "pointer-events-none -translate-x-4 scale-x-[0.75] opacity-0",
          )}
          style={{ transformOrigin: "left center" }}
        >
          {visibleItems.slice(4).map((item) => (
            <NavigationLink
              key={item.to}
              item={item}
              villageSlug={villageSlug}
              villageMode={villageMode}
              menuOpen={menuOpen}
              dark={dark}
              onSelect={() => {
                setMenuOpen(false);
                toggleRef.current?.focus();
              }}
            />
          ))}
        </div>

        <button
          ref={toggleRef}
          type="button"
          aria-label={`${activePage.label} — ${menuOpen ? "tutup" : "buka"} menu navigasi`}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation-tray mobile-navigation-tray-right"
          onClick={() => setMenuOpen((open) => !open)}
          onDoubleClick={() => {
            setMenuOpen(false);
            void navigate({ to: "/" });
          }}
          className={cn(
            "absolute left-1/2 top-[3px] z-20 flex size-[54px] -translate-x-1/2 items-center justify-center rounded-full border-[3px] transition-[background-color,transform] duration-150 hover:-translate-y-px active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
            dark
              ? "border-[#1b1b17] bg-[#d1b46a] text-[#141411] shadow-[0_4px_14px_rgba(209,180,106,0.25),0_1px_3px_rgba(0,0,0,0.35)] hover:bg-[#dfc37b] focus-visible:ring-[#d1b46a] focus-visible:ring-offset-[#1b1b17]"
              : "border-white bg-[#164a32] text-white shadow-[0_4px_12px_rgba(22,74,50,0.24),0_1px_3px_rgba(0,0,0,0.08)] hover:bg-[#1d5c3f] focus-visible:ring-[#164a32]",
          )}
        >
          <ActiveIcon
            className={cn(
              "size-6 transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
              menuOpen && "rotate-[360deg]",
            )}
            aria-hidden="true"
          />
        </button>
      </div>
    </nav>
  );
}

function NavigationLink({
  item,
  villageSlug,
  villageMode,
  menuOpen,
  dark,
  onSelect,
}: {
  item: (typeof NAV_ITEMS)[number] | (typeof VILLAGE_MOBILE_LINKS)[number];
  villageSlug?: string;
  villageMode: boolean;
  menuOpen: boolean;
  dark: boolean;
  onSelect: () => void;
}) {
  const Icon = item.icon;
  const className = cn(
    "mx-auto flex size-8 items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 hover:-translate-y-px active:scale-95 focus-visible:outline-none focus-visible:ring-2",
    dark
      ? "text-[#a39e93] hover:bg-[#25241e] hover:text-[#d1b46a] focus-visible:ring-[#d1b46a]"
      : "text-[#5c574d] hover:bg-white hover:text-[#164a32] focus-visible:ring-[#164a32]",
  );
  const linkProps = {
    title: item.label,
    "aria-label": item.label,
    tabIndex: menuOpen ? undefined : -1,
    onClick: onSelect,
    className,
  };
  const linkContents = <Icon className="size-[17px]" aria-hidden="true" />;

  if (item.scope === "village" && villageMode && villageSlug) {
    return (
      <Link to={item.to} params={{ slug: villageSlug }} {...linkProps}>
        {linkContents}
      </Link>
    );
  }

  return (
    <Link to={item.to} {...linkProps}>
      {linkContents}
    </Link>
  );
}
