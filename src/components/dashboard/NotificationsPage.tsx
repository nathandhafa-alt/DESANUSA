import { useRouter } from "@tanstack/react-router";
import { Bell, CheckCheck, RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "./PageHeader";
import { EmptyState } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useNotifications } from "@/hooks/use-notifications";
import { cn } from "@/lib/utils";
import { waktu } from "@/utils/format";

/** Notification center shared by every role. */
export function NotificationsPage() {
  const { user } = useAuth();
  const { notifications, unreadCount, loading, error, refresh, markRead, markAllRead, remove } =
    useNotifications();
  const router = useRouter();
  const [tab, setTab] = useState<"semua" | "belum">("semua");
  if (!user) return null;
  const shown = tab === "belum" ? notifications.filter((item) => !item.read) : notifications;

  async function handleMarkAllRead() {
    try {
      await markAllRead();
      toast.success("Semua notifikasi ditandai telah dibaca.");
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Notifikasi gagal diperbarui.");
    }
  }

  return (
    <>
      <PageHeader
        title="Notifikasi"
        description={`${unreadCount} belum dibaca dari ${notifications.length} notifikasi.`}
        actions={
          <>
            <Button variant="outline" onClick={() => void refresh()} disabled={loading}>
              <RefreshCw className={loading ? "animate-spin" : ""} /> Muat ulang
            </Button>
            <Button variant="outline" disabled={unreadCount === 0} onClick={() => void handleMarkAllRead()}>
              <CheckCheck /> Tandai semua dibaca
            </Button>
          </>
        }
      />
      {error && (
        <p role="alert" className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          Notifikasi gagal dimuat dari server: {error}
        </p>
      )}
      <div className="mb-4 flex gap-2">
        {(["semua", "belum"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={cn("rounded-full border px-4 py-2 text-sm font-medium transition", tab === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground")}>
            {t === "semua" ? "Semua" : `Belum dibaca (${unreadCount})`}
          </button>
        ))}
      </div>
      {loading && notifications.length === 0 ? (
        <EmptyState icon={Bell} title="Memuat notifikasi…" description="Mengambil pemberitahuan dari server." />
      ) : shown.length === 0 ? (
        <EmptyState icon={Bell} title="Tidak ada notifikasi" description="Pemberitahuan baru akan muncul di sini." />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
          {shown.map((notification) => (
            <li key={notification.id} className={cn("flex items-start gap-3 p-4", !notification.read && "bg-secondary/50")}>
              <span className={cn("mt-2 size-2 shrink-0 rounded-full", notification.read ? "bg-border" : "bg-gold")} />
              <button
                type="button"
                className="min-w-0 flex-1 text-left"
                onClick={async () => {
                  try {
                    if (!notification.read) await markRead(notification.id);
                    if (notification.link) router.history.push(notification.link);
                  } catch (reason) {
                    toast.error(reason instanceof Error ? reason.message : "Notifikasi gagal diperbarui.");
                  }
                }}
              >
                <p className="font-semibold text-foreground">{notification.title}</p>
                <p className="text-sm text-muted-foreground">{notification.message}</p>
                <p className="mt-1 text-xs text-muted-foreground">{waktu(notification.created_at)}{notification.link ? " · Buka →" : ""}</p>
              </button>
              <Button variant="ghost" size="icon" aria-label="Hapus notifikasi" onClick={async () => {
                try {
                  await remove(notification.id);
                  toast.success("Notifikasi dihapus.");
                } catch (reason) {
                  toast.error(reason instanceof Error ? reason.message : "Notifikasi gagal dihapus.");
                }
              }}>
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
