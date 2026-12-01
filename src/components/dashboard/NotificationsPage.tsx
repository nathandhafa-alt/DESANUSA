import { useRouter } from "@tanstack/react-router";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "./PageHeader";
import { EmptyState } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { db, useDb } from "@/services/store";
import { waktu } from "@/utils/format";

/** Notification center shared by every role. */
export function NotificationsPage() {
  const { user } = useAuth();
  const all = useDb().notifications;
  const router = useRouter();
  const [tab, setTab] = useState<"semua" | "belum">("semua");
  if (!user) return null;
  const mine = all.filter((n) => n.userId === user.id);
  const unread = mine.filter((n) => !n.read);
  const shown = tab === "belum" ? unread : mine;

  return (
    <>
      <PageHeader
        title="Notifikasi"
        description={`${unread.length} belum dibaca dari ${mine.length} notifikasi.`}
        actions={
          <Button variant="outline" disabled={unread.length === 0} onClick={() => unread.forEach((n) => db.update("notifications", n.id, { read: true }))}>
            <CheckCheck /> Tandai semua dibaca
          </Button>
        }
      />
      <div className="mb-4 flex gap-2">
        {(["semua", "belum"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={cn("rounded-full border px-4 py-2 text-sm font-medium transition", tab === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground")}>
            {t === "semua" ? "Semua" : `Belum dibaca (${unread.length})`}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <EmptyState icon={Bell} title="Tidak ada notifikasi" description="Pemberitahuan baru akan muncul di sini." />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
          {shown.map((n) => (
            <li key={n.id} className={cn("flex items-start gap-3 p-4", !n.read && "bg-secondary/50")}>
              <span className={cn("mt-2 size-2 shrink-0 rounded-full", n.read ? "bg-border" : "bg-gold")} />
              <button
                type="button"
                className="min-w-0 flex-1 text-left"
                onClick={() => {
                  db.update("notifications", n.id, { read: true });
                  if (n.link) router.history.push(n.link);
                }}
              >
                <p className="font-semibold text-foreground">{n.title}</p>
                <p className="text-sm text-muted-foreground">{n.text}</p>
                <p className="mt-1 text-xs text-muted-foreground">{waktu(n.date)}{n.link ? " · Buka →" : ""}</p>
              </button>
              <Button variant="ghost" size="icon" aria-label="Hapus notifikasi" onClick={() => db.remove("notifications", n.id)}>
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
