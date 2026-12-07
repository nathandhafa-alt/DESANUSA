import { Link } from "@tanstack/react-router";
import { Compass, Home, MapPin, Sparkles, Store } from "lucide-react";
import { useScrolled } from "@/hooks/use-data";
import { cn } from "@/lib/utils";

const LEFT_LINKS = [
  { to: "/desa", label: "Jelajahi", icon: Compass },
  { to: "/wisata", label: "Wisata", icon: MapPin },
] as const;

const RIGHT_LINKS = [
  { to: "/umkm", label: "UMKM", icon: Store },
  { to: "/potensi", label: "Potensi", icon: Sparkles },
] as const;

export function MobileBottomNav({ overlay = false }: { overlay?: boolean }) {
  const scrolled = useScrolled();
  const floating = overlay && !scrolled;

  return (
    <nav
      aria-label="Navigasi bawah seluler"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 transition-all duration-500 xl:hidden",
        floating
          ? "bg-transparent text-on-image"
          : "border-t border-border bg-background/90 text-foreground backdrop-blur-xl"
      )}
    >
      <div className="mx-auto grid h-18 max-w-lg grid-cols-5 items-center px-2">
        {/* Left 2 items */}
        {LEFT_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "group flex flex-col items-center justify-center gap-1 py-1 transition",
                floating ? "text-on-image/80 hover:text-on-image" : "text-muted-foreground hover:text-foreground"
              )}
              activeProps={{ className: "!text-primary font-semibold" }}
            >
              {({ isActive }) => (
                <>
                  <div
                    className={cn(
                      "flex h-8 w-12 items-center justify-center rounded-full transition-colors",
                      isActive
                        ? "bg-primary/20 text-primary"
                        : floating
                        ? "group-hover:bg-on-image/15"
                        : "group-hover:bg-secondary"
                    )}
                  >
                    <Icon className="size-5" strokeWidth={isActive ? 2.4 : 2} />
                  </div>
                  <span className="text-[11px] leading-none">{item.label}</span>
                </>
              )}
            </Link>
          );
        })}

        {/* Center Raised Button: Beranda */}
        <Link
          to="/"
          activeOptions={{ exact: true }}
          className="group flex flex-col items-center justify-center"
        >
          {({ isActive }) => (
            <>
              <div
                className={cn(
                  "-mt-7 flex size-14 items-center justify-center rounded-full shadow-lg transition-all duration-500 group-active:scale-95",
                  floating ? "border-4 border-white/20" : "border-4 border-background",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-primary/30"
                    : "bg-primary/90 text-primary-foreground hover:bg-primary"
                )}
              >
                <Home className="size-6" strokeWidth={2.4} />
              </div>
              <span
                className={cn(
                  "mt-1 text-[11px] leading-none transition-colors",
                  isActive
                    ? floating
                      ? "font-semibold text-on-image"
                      : "font-semibold text-primary"
                    : floating
                    ? "text-on-image/80"
                    : "text-muted-foreground"
                )}
              >
                Beranda
              </span>
            </>
          )}
        </Link>

        {/* Right 2 items */}
        {RIGHT_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "group flex flex-col items-center justify-center gap-1 py-1 transition",
                floating ? "text-on-image/80 hover:text-on-image" : "text-muted-foreground hover:text-foreground"
              )}
              activeProps={{ className: "!text-primary font-semibold" }}
            >
              {({ isActive }) => (
                <>
                  <div
                    className={cn(
                      "flex h-8 w-12 items-center justify-center rounded-full transition-colors",
                      isActive
                        ? "bg-primary/20 text-primary"
                        : floating
                        ? "group-hover:bg-on-image/15"
                        : "group-hover:bg-secondary"
                    )}
                  >
                    <Icon className="size-5" strokeWidth={isActive ? 2.4 : 2} />
                  </div>
                  <span className="text-[11px] leading-none">{item.label}</span>
                </>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}