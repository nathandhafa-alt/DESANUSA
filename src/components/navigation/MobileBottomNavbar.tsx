import { Link } from "@tanstack/react-router";
import { Compass, Home, MapPin, Sparkles, Store } from "lucide-react";
import { cn } from "@/lib/utils";

const LEFT_LINKS = [
  { to: "/desa", label: "Jelajahi", icon: Compass },
  { to: "/wisata", label: "Wisata", icon: MapPin },
] as const;

const RIGHT_LINKS = [
  { to: "/umkm", label: "UMKM", icon: Store },
  { to: "/potensi", label: "Potensi", icon: Sparkles },
] as const;

export function MobileBottomNav() {
  return (
    <nav
      aria-label="Navigasi bawah seluler"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-xl xl:hidden"
    >
      <div className="mx-auto grid h-18 max-w-lg grid-cols-5 items-center px-2">
        {/* Left 2 items */}
        {LEFT_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group flex flex-col items-center justify-center gap-1 py-1 text-muted-foreground transition hover:text-foreground"
              activeProps={{ className: "!text-primary font-semibold" }}
            >
              {({ isActive }) => (
                <>
                  <div
                    className={cn(
                      "flex h-8 w-12 items-center justify-center rounded-full transition-colors",
                      isActive ? "bg-primary/15 text-primary" : "group-hover:bg-secondary"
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
                  "-mt-7 flex size-14 items-center justify-center rounded-full border-4 border-background shadow-lg transition-transform duration-200 group-active:scale-95",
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
                  isActive ? "font-semibold text-primary" : "text-muted-foreground"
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
              className="group flex flex-col items-center justify-center gap-1 py-1 text-muted-foreground transition hover:text-foreground"
              activeProps={{ className: "!text-primary font-semibold" }}
            >
              {({ isActive }) => (
                <>
                  <div
                    className={cn(
                      "flex h-8 w-12 items-center justify-center rounded-full transition-colors",
                      isActive ? "bg-primary/15 text-primary" : "group-hover:bg-secondary"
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