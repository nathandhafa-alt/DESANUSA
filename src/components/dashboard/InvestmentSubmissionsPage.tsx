import { useCallback, useEffect, useState } from "react";
import { FileText, RefreshCw } from "lucide-react";
import { EmptyState } from "@/components/common/States";
import { PageHeader, Panel } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  desanusaService,
  type ApiInvestmentSubmission,
  type ApiSubmissionStatus,
} from "@/services/desanusaService";
import { waktu } from "@/utils/format";

const STATUS_LABELS: Record<ApiSubmissionStatus, string> = {
  submitted: "Diajukan",
  under_review: "Sedang ditinjau",
  need_revision: "Perlu perbaikan",
  approved_for_discussion: "Siap dibahas",
  in_negotiation: "Dalam negosiasi",
  accepted: "Disetujui",
  rejected: "Ditolak",
  withdrawn: "Dibatalkan",
  completed: "Investasi selesai",
};

export function InvestmentSubmissionsPage() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<ApiInvestmentSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setSubmissions(await desanusaService.getInvestmentSubmissions());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Pengajuan tidak dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!user || user.role !== "mitra") return null;

  return (
    <>
      <PageHeader
        title="Proposal saya"
        description="Pantau tanggapan desa dan laporan hasil kerja sama atas proposal Anda."
        actions={
          <Button variant="outline" onClick={() => void refresh()} disabled={loading}>
            <RefreshCw className={loading ? "animate-spin" : ""} />
            Muat ulang
          </Button>
        }
      />
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          Pengajuan gagal dimuat dari server: {error}
        </p>
      )}
      {loading && submissions.length === 0 ? (
        <EmptyState
          title="Memuat pengajuan…"
          description="Mengambil status proposal dari server."
        />
      ) : submissions.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Belum ada proposal"
          description="Proposal yang Anda ajukan akan tercatat di sini."
        />
      ) : (
        <div className="space-y-4">
          {submissions.map((submission) => (
            <Panel key={submission.id}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-semibold">{submission.proposal_title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {submission.opportunity_title || "Peluang kemitraan"} ·{" "}
                    {submission.village_name || "Desa"}
                  </p>
                  {submission.submitted_at && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Diajukan {waktu(submission.submitted_at)}
                    </p>
                  )}
                </div>
                <span className="inline-flex w-fit rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                  {STATUS_LABELS[submission.status]}
                </span>
              </div>
              {submission.latest_status_note && (
                <div className="mt-4 rounded-xl border border-border p-4">
                  <p className="text-sm font-semibold">
                    {submission.status === "completed"
                      ? "Laporan hasil kerja sama"
                      : "Catatan desa"}
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
                    {submission.latest_status_note}
                  </p>
                </div>
              )}
            </Panel>
          ))}
        </div>
      )}
    </>
  );
}
