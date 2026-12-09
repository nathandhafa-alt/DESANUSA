import { useCallback, useEffect, useState } from "react";
import {
  ArrowUpRight,
  BellRing,
  Building2,
  CheckCircle2,
  Clock3,
  Handshake,
  MapPinned,
  RefreshCw,
  Sprout,
  Store,
  type LucideIcon,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/States";
import { ApiException, apiFetch, type ApiResponse } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { ROLE_LABEL } from "@/utils/roles";
import { PageHeader, Panel } from "./PageHeader";

interface AdminAnalytics {
  villages_count: number;
  potentials_count: number;
  tourism_count: number;
  umkm_total: number;
  umkm_verified: number;
  investment_opportunities_count: number;
  open_complaints_count: number;
  news_count: number;
}

interface Metric {
  key: keyof AdminAnalytics;
  label: string;
  icon: LucideIcon;
  tone: string;
}

const primaryMetrics: Metric[] = [
  {
    key: "villages_count",
    label: "Desa terdaftar",
    icon: Building2,
    tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  {
    key: "tourism_count",
    label: "Destinasi wisata",
    icon: MapPinned,
    tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  {
    key: "umkm_total",
    label: "UMKM terdata",
    icon: Store,
    tone: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  {
    key: "investment_opportunities_count",
    label: "Peluang investasi",
    icon: Handshake,
    tone: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
];

const secondaryMetrics: Metric[] = [
  {
    key: "potentials_count",
    label: "Potensi desa",
    icon: Sprout,
    tone: "bg-lime-500/10 text-lime-700 dark:text-lime-300",
  },
  {
    key: "umkm_verified",
    label: "UMKM terverifikasi",
    icon: CheckCircle2,
    tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  {
    key: "open_complaints_count",
    label: "Pengaduan terbuka",
    icon: BellRing,
    tone: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
  {
    key: "news_count",
    label: "Berita desa",
    icon: Clock3,
    tone: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  },
];

const roleActions: Record<string, { label: string; page: string; icon: LucideIcon }[]> = {
  super: [
    { label: "Tambah desa", page: "desa", icon: Building2 },
    { label: "Kelola potensi", page: "potensi", icon: Sprout },
    { label: "Kelola destinasi", page: "destinasi", icon: MapPinned },
    { label: "Kelola UMKM", page: "umkm", icon: Store },
    { label: "Kelola investasi", page: "peluang", icon: Handshake },
    { label: "Tinjau konten", page: "persetujuan-konten", icon: CheckCircle2 },
  ],
  provinsi: [
    { label: "Tinjau konten", page: "persetujuan-konten", icon: CheckCircle2 },
    { label: "Tambah destinasi", page: "wisata", icon: MapPinned },
    { label: "Kelola UMKM", page: "umkm", icon: Store },
  ],
  desa: [
    { label: "Kelola potensi", page: "potensi", icon: Sprout },
    { label: "Kelola wisata", page: "wisata", icon: MapPinned },
    { label: "Kelola UMKM", page: "umkm", icon: Store },
  ],
};

function formatted(value: number | undefined): string {
  return Number(value ?? 0).toLocaleString("id-ID");
}

export function AdminOverview({ title = "Ringkasan Aktivitas" }: { title?: string }) {
  const { user } = useAuth();
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await apiFetch<ApiResponse<AdminAnalytics>>("/admin/analytics");
      if (!response.success || !response.data) {
        throw new ApiException("Server tidak mengembalikan ringkasan admin.", 502);
      }
      setData(response.data);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Ringkasan tidak dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const actions = user ? (roleActions[user.role] ?? []) : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description="Pantau data dan aktivitas wilayah Anda dari satu tempat."
        actions={
          <Button variant="outline" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={loading ? "animate-spin" : ""} /> Perbarui data
          </Button>
        }
      />

      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-primary/80 p-6 text-primary-foreground shadow-soft md:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/70">
              {user ? ROLE_LABEL[user.role] : "Dashboard"}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
              Selamat datang, {user?.name.split(" ")[0] ?? "Admin"}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-primary-foreground/80">
              Ringkasan langsung dari database untuk membantu Anda mengelola layanan dan
              perkembangan desa.
            </p>
          </div>
          {actions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {actions.map((action) => (
                <Button
                  key={action.page}
                  variant="secondary"
                  asChild
                  className="border border-white/15 bg-white/10 text-primary-foreground hover:bg-white/20"
                >
                  <Link to="/dashboard/$page" params={{ page: action.page }}>
                    <action.icon /> {action.label} <ArrowUpRight />
                  </Link>
                </Button>
              ))}
            </div>
          )}
        </div>
      </section>

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          Gagal mengambil ringkasan dari API: {error}
        </p>
      ) : loading && !data ? (
        <EmptyState title="Memuat ringkasan…" description="Mengambil data terbaru dari database." />
      ) : data ? (
        <>
          <section
            aria-label="Ringkasan utama"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {primaryMetrics.map((metric) => (
              <Panel key={metric.key} className="transition-shadow hover:shadow-elevated">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{metric.label}</p>
                    <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
                      {formatted(data[metric.key])}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">Data tersimpan di platform</p>
                  </div>
                  <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${metric.tone}`}
                  >
                    <metric.icon className="size-5" />
                  </span>
                </div>
              </Panel>
            ))}
          </section>

          <Panel
            title="Aktivitas dan layanan"
            description="Indikator operasional dalam cakupan akun Anda."
          >
            <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
              {secondaryMetrics.map((metric, index) => (
                <div
                  key={metric.key}
                  className={`flex items-center gap-3 py-4 sm:px-4 ${index > 1 ? "lg:border-l lg:border-border" : ""} ${index % 2 === 1 ? "sm:border-l sm:border-border" : ""}`}
                >
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${metric.tone}`}
                  >
                    <metric.icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xl font-semibold leading-none">
                      {formatted(data[metric.key])}
                    </p>
                    <p className="mt-1.5 truncate text-xs text-muted-foreground">{metric.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </>
      ) : null}
    </div>
  );
}
