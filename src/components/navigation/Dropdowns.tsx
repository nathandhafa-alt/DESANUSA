import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Bell, LayoutDashboard, LogOut } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { useNotifications } from "@/hooks/use-notifications";
import { cn } from "@/lib/utils";
import { initials, waktu } from "@/utils/format";
import { ROLE_LABEL } from "@/utils/roles";

const iconBtn = "relative flex size-10 items-center justify-center rounded-full transition hover:bg-current/10";

export function NotificationDropdown({ className }: { className?: string }) {
  const { user } = useAuth();
  const { notifications, unreadCount, error, markRead, markAllRead } = useNotifications();
  const router = useRouter();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn(iconBtn, className)} aria-label={`Notifikasi${unreadCount ? `, ${unreadCount} belum dibaca` : ""}`}>
        <Bell className="size-5" />
        {unreadCount > 0 && <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-gold-foreground">{unreadCount}</span>}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 rounded-2xl p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="font-semibold">Notifikasi</p>
          {unreadCount > 0 && (
            <button type="button" className="text-xs font-medium text-primary hover:underline" onClick={async () => {
              try {
                await markAllRead();
              } catch (reason) {
                toast.error(reason instanceof Error ? reason.message : "Notifikasi gagal diperbarui.");
              }
            }}>
              Baca semua
            </button>
          )}
        </div>
        {!user ? (
          <div className="p-5 text-center text-sm text-muted-foreground">
            Masuk untuk melihat notifikasi Anda.
            <Link to="/masuk" className="mt-3 block rounded-full bg-primary px-4 py-2 font-semibold text-primary-foreground">Masuk</Link>
          </div>
        ) : notifications.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">{error ? "Notifikasi gagal dimuat dari server." : "Belum ada notifikasi."}</p>
        ) : (
          <div className="max-h-80 overflow-y-auto">
            {notifications.slice(0, 6).map((notification) => (
              <button
                key={notification.id}
                type="button"
                onClick={async () => {
                  try {
                    if (!notification.read) await markRead(notification.id);
                    if (notification.link) router.history.push(notification.link);
                  } catch (reason) {
                    toast.error(reason instanceof Error ? reason.message : "Notifikasi gagal diperbarui.");
                  }
                }}
                className={cn("flex w-full gap-3 border-b border-border px-4 py-3 text-left transition last:border-0 hover:bg-muted/60", !notification.read && "bg-secondary/50")}
              >
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", notification.read ? "bg-border" : "bg-gold")} />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-foreground">{notification.title}</span>
                  <span className="line-clamp-2 block text-xs text-muted-foreground">{notification.message}</span>
                  <span className="mt-1 block text-[11px] text-muted-foreground">{waktu(notification.created_at)}</span>
                </span>
              </button>
            ))}
          </div>
        )}
        {user && (
          <Link to="/dashboard/$page" params={{ page: "notifikasi" }} className="block border-t border-border px-4 py-3 text-center text-sm font-semibold text-primary hover:bg-muted/60">
            Lihat semua notifikasi
          </Link>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ProfileDropdown({ className }: { className?: string }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn("flex items-center gap-2 rounded-full p-1 pr-3 transition hover:bg-current/10", className)} aria-label="Menu profil">
        <span className="flex size-8 items-center justify-center rounded-full bg-gold text-xs font-bold text-gold-foreground">{initials(user.name)}</span>
        <span className="hidden max-w-28 truncate text-sm font-medium sm:block">{user.name.split(" ")[0]}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-2xl">
        <DropdownMenuLabel>
          <p className="truncate">{user.name}</p>
          <p className="truncate text-xs font-normal text-muted-foreground">{ROLE_LABEL[user.role]} · {user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void navigate({ to: "/dashboard" })}><LayoutDashboard /> Dashboard</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            logout();
            toast.success("Anda telah keluar.");
            void navigate({ to: "/" });
          }}
        >
          <LogOut /> Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
