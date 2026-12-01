import { cn } from "@/lib/utils";

const TONE: Record<string, string> = {
  success: "bg-success/15 text-success border-success/30",
  warning: "bg-warning/20 text-foreground border-warning/40",
  info: "bg-info/15 text-info border-info/30",
  danger: "bg-destructive/12 text-destructive border-destructive/30",
  neutral: "bg-muted text-muted-foreground border-border",
};

const MAP: Record<string, keyof typeof TONE> = {
  Terbuka: "success", Disetujui: "success", Selesai: "success", Aktif: "success", Dikonfirmasi: "success",
  Diproses: "warning", Ditinjau: "warning", "Dalam Proses": "warning", Diusulkan: "warning", Cuti: "warning", Konstruksi: "warning",
  Diajukan: "info", Diterima: "info", Diskusi: "info", Perencanaan: "info",
  Ditolak: "danger", Ditutup: "neutral", Nonaktif: "neutral",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const tone = MAP[status] ?? "neutral";
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold", TONE[tone], className)}>
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
