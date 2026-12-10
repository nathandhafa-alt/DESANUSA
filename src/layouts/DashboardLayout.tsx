import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, LogOut, Menu, Search, X } from "lucide-react";
import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { LoadingState } from "@/components/common/States";
import { DashboardMobileNav } from "@/components/dashboard/DashboardMobileNav";
import { NotificationDropdown, ProfileDropdown } from "@/components/navigation/Dropdowns";
import { Logo } from "@/components/navigation/Logo";
import { MENUS } from "@/dashboard/registry";
import type { MenuItem } from "@/dashboard/types";
import { useAuth } from "@/hooks/use-auth";
import { useMounted } from "@/hooks/use-data";
import { cn } from "@/lib/utils";
import { useDb } from "@/services/store";
import type { User } from "@/types";
import { ROLE_LABEL } from "@/utils/roles";
import { scopeLabel } from "@/utils/scope";

export function DashboardSidebar({ user, items, active, onNavigate }: { user: User; items: MenuItem[]; active: string; onNavigate?: () => void }) {
  const villages = useDb().villages;
  const { logout } = useAuth();
  const navigate = useNavigate();
  const village = villages.find((v) => v.id === user.villageId);
  const context = village ? village.name : scopeLabel(user) || (user.org ?? "");
  let lastGroup: string | undefined;

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="px-5 pb-4 pt-6">
        <Link to="/" aria-label="DESANUSA — beranda"><Logo /></Link>
        <div className="mt-5 rounded-xl bg-sidebar-accent px-3.5 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sidebar-primary">{ROLE_LABEL[user.role]}</p>
          <p className="mt-0.5 truncate text-sm font-semibold text-sidebar-accent-foreground">{context || user.name}</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-5" aria-label="Menu dashboard">
        {items.filter((m) => !m.hidden).map((m) => {
          const heading = m.group && m.group !== lastGroup ? m.group : null;
          lastGroup = m.group;
          return (
            <Fragment key={m.key}>
              {heading && <p className="px-3 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-sidebar-foreground/50">{heading}</p>}
              <Link
                to="/dashboard/$page"
                params={{ page: m.key }}
                {...(onNavigate ? { onClick: onNavigate } : {})}
                aria-current={active === m.key ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active === m.key ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm" : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <m.icon className="size-4 shrink-0" />
                <span className="truncate">{m.label}</span>
              </Link>
            </Fragment>
          );
        })}
      </nav>
      <div className="space-y-0.5 border-t border-sidebar-border p-3">
        {village && (
          <Link to="/desa/$slug" params={{ slug: village.slug }} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-sidebar-foreground/80 transition hover:bg-sidebar-accent">
            <ArrowLeft className="size-4" /> Lihat portal desa
          </Link>
        )}
        <button
          type="button"
          onClick={() => {
            logout();
            toast.success("Anda telah keluar.");
            void navigate({ to: "/" });
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-sidebar-foreground/80 transition hover:bg-sidebar-accent"
        >
          <LogOut className="size-4" /> Keluar
        </button>
      </div>
    </div>
  );
}

/** Shell for every role dashboard: role-based sidebar, breadcrumb, menu search, notifications and profile. */
export function DashboardLayout({ children }: { children: ReactNode }) {
  const mounted = useMounted();
  const { user } = useAuth();
  const navigate = useNavigate();
  const params = useParams({ strict: false });
  const active = params.page ?? "";
  const [drawer, setDrawer] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    if (mounted && !user) void navigate({ to: "/masuk" });
  }, [mounted, user, navigate]);

  const items = user ? MENUS[user.role] : [];
  const current = items.find((m) => m.key === active);
  const matches = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? items.filter((m) => m.label.toLowerCase().includes(t)).slice(0, 6) : [];
  }, [q, items]);

  if (!mounted || !user) return <LoadingState label="Menyiapkan dashboard…" className="min-h-screen" />;

  return (
    <div className="min-h-screen bg-muted/30 text-foreground lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-sidebar-border shadow-sm lg:block">
        <DashboardSidebar user={user} items={items} active={active} />
      </aside>
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu dashboard">
          <button type="button" className="absolute inset-0 bg-scrim/60" aria-label="Tutup menu" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-elevated">
            <DashboardSidebar user={user} items={items} active={active} onNavigate={() => setDrawer(false)} />
          </div>
          <button type="button" className="glass absolute right-4 top-4 rounded-full p-2 text-on-image" aria-label="Tutup menu" onClick={() => setDrawer(false)}><X className="size-5" /></button>
        </div>
      )}
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border/80 bg-background/95 px-4 shadow-sm backdrop-blur-xl md:px-8">
        <button type="button" className="flex size-10 items-center justify-center rounded-full hover:bg-muted lg:hidden" aria-label="Buka menu" onClick={() => setDrawer(true)}>
          <Menu className="size-5" />
        </button>
        <p className="truncate text-sm font-semibold text-foreground md:hidden">
          {current?.label ?? "Dashboard"}
        </p>
        <div className="hidden min-w-0 md:block">
          <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, ...(current ? [params.id ? { label: current.label, href: `/dashboard/${current.key}` } : { label: current.label }] : []), ...(params.id ? [{ label: "Detail" }] : [])]} />
        </div>
        <div className="relative ml-auto w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari menu…" aria-label="Cari menu dashboard"
            className="h-10 w-full rounded-full border border-input bg-card pl-10 pr-4 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
          />
          {q.trim() && (
            <div className="absolute inset-x-0 top-12 overflow-hidden rounded-2xl border border-border bg-popover shadow-elevated">
              {matches.length === 0 && <p className="p-4 text-sm text-muted-foreground">Menu tidak ditemukan.</p>}
              {matches.map((m) => (
                <Link key={m.key} to="/dashboard/$page" params={{ page: m.key }} onClick={() => setQ("")} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-muted">
                  <m.icon className="size-4 text-primary" /> {m.label}
                </Link>
              ))}
            </div>
          )}
        </div>
        <NotificationDropdown />
        <ProfileDropdown />
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-6 pb-44 md:px-8 md:py-8 md:pb-44 lg:pb-8">{children}</main>
      <DashboardMobileNav items={items} activeKey={active} />
    </div>
  );
}
