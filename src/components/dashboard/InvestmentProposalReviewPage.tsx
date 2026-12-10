import { useCallback, useEffect, useState } from "react";
import { Archive, Check, Download, FileText, Phone, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/States";
import { PageHeader, Panel } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { FormTextarea } from "@/components/forms/Fields";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/use-auth";
import {
  desanusaService,
  type ApiProposalDocument,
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
  withdrawn: "Dibatalkan investor",
  completed: "Investasi selesai",
};

const CAN_APPROVE: ApiSubmissionStatus[] = [
  "submitted",
  "under_review",
  "need_revision",
  "approved_for_discussion",
  "in_negotiation",
];

const CAN_REJECT: ApiSubmissionStatus[] = [
  "submitted",
  "under_review",
  "need_revision",
  "approved_for_discussion",
  "in_negotiation",
];

export function InvestmentProposalReviewPage() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<ApiInvestmentSubmission[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [openingDocumentId, setOpeningDocumentId] = useState<string | null>(null);
  const [openedDocument, setOpenedDocument] = useState<{
    url: string;
    fileName: string;
    contentType: string;
  } | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setSubmissions(await desanusaService.getInvestmentSubmissions());
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Proposal tidak dapat dimuat.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const url = openedDocument?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [openedDocument?.url]);

  if (!user || (user.role !== "desa" && user.role !== "super")) return null;

  const selected =
    submissions.find((submission) => String(submission.id) === selectedId) ?? submissions[0];

  async function updateStatus(status: ApiSubmissionStatus, notes?: string) {
    if (!selected) return;
    if (status === "completed" && !notes?.trim()) {
      toast.error("Isi laporan hasil kerja sama sebelum menandai investasi selesai.");
      return;
    }
    setSaving(true);
    try {
      await desanusaService.reviewInvestmentSubmission(String(selected.id), status, notes?.trim());
      toast.success(`Status proposal diperbarui: ${STATUS_LABELS[status]}.`);
      setReport("");
      await refresh();
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Status proposal gagal diperbarui.");
    } finally {
      setSaving(false);
    }
  }

  async function closeOpportunity() {
    if (!selected) return;
    setSaving(true);
    try {
      await desanusaService.closeInvestmentOpportunity(String(selected.id));
      toast.success("Peluang ditutup dan tetap tampil di halaman umum.");
      await refresh();
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Peluang gagal ditutup.");
    } finally {
      setSaving(false);
    }
  }

  async function openDocument(document: ApiProposalDocument) {
    if (!selected) return;
    setOpeningDocumentId(document.id);
    try {
      const file = await desanusaService.getInvestmentDocument(String(selected.id), document.id);
      setOpenedDocument({
        url: URL.createObjectURL(file),
        fileName: document.file_name,
        contentType: file.type,
      });
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Dokumen tidak dapat dibuka.");
    } finally {
      setOpeningDocumentId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Proposal & kemitraan"
        description="Hubungi investor melalui nomor HP yang dicantumkan, lalu catat keputusan dan laporan penyelesaian kerja sama."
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
          Proposal gagal dimuat dari server: {error}
        </p>
      )}
      {loading && submissions.length === 0 ? (
        <EmptyState
          title="Memuat proposal…"
          description="Mengambil proposal kemitraan dari server."
        />
      ) : submissions.length === 0 ? (
        <EmptyState
          title="Belum ada proposal"
          description="Proposal investor yang masuk ke desa akan muncul di sini."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.6fr)]">
          <Panel className="h-fit">
            <h2 className="mb-3 font-semibold">Proposal masuk ({submissions.length})</h2>
            <div className="space-y-2">
              {submissions.map((submission) => (
                <button
                  key={submission.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(String(submission.id));
                    setReport("");
                    setOpenedDocument(null);
                  }}
                  className={`w-full rounded-xl border p-3 text-left transition hover:bg-muted/60 ${
                    selected?.id === submission.id
                      ? "border-primary bg-secondary/60"
                      : "border-border"
                  }`}
                >
                  <span className="block font-medium">{submission.proposal_title}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {submission.organization_name || "Investor"} ·{" "}
                    {STATUS_LABELS[submission.status]}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {submission.village_name || "Desa"}
                  </span>
                </button>
              ))}
            </div>
          </Panel>

          {selected && (
            <div className="space-y-5">
              <Panel>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">{selected.proposal_title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {selected.organization_name || "Investor"} · {selected.opportunity_title}
                      {selected.village_name ? ` · ${selected.village_name}` : ""}
                    </p>
                    {selected.submitted_at && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Diajukan {waktu(selected.submitted_at)}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex w-fit rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                    {STATUS_LABELS[selected.status]}
                  </span>
                </div>
                <p className="mt-4 whitespace-pre-line text-sm">
                  {selected.description || "Investor belum menambahkan ringkasan proposal."}
                </p>
                <dl className="mt-4 grid gap-3 rounded-xl bg-muted/50 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-muted-foreground">Perkiraan nilai kerja sama</dt>
                    <dd className="mt-1 font-medium">
                      {selected.financing_plan || "Belum dicantumkan"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Jangka waktu</dt>
                    <dd className="mt-1 font-medium">
                      {selected.execution_plan || "Belum dicantumkan"}
                    </dd>
                  </div>
                  {selected.documents && selected.documents.length > 0 ? (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-muted-foreground">Dokumen pendukung</dt>
                      <dd className="mt-2 flex flex-wrap gap-2">
                        {selected.documents.map((document) => (
                          <Button
                            key={document.id}
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={openingDocumentId === document.id}
                            onClick={() => void openDocument(document)}
                          >
                            <FileText className="size-4" />
                            {openingDocumentId === document.id
                              ? "Membuka…"
                              : `Buka ${document.file_name}`}
                          </Button>
                        ))}
                      </dd>
                    </div>
                  ) : selected.support_form ? (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-muted-foreground">Dokumen pendukung lama</dt>
                      <dd className="mt-1 font-medium">{selected.support_form}</dd>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Pengajuan lama hanya menyimpan nama berkas. Minta investor mengunggah ulang
                        dokumennya agar dapat dibuka.
                      </p>
                    </div>
                  ) : null}
                </dl>
                <div className="mt-4 rounded-xl bg-muted/50 p-4">
                  <p className="text-sm font-semibold">Kontak investor</p>
                  {selected.contact_phone ? (
                    <a
                      href={`tel:${selected.contact_phone.replace(/[^\d+]/g, "")}`}
                      className="mt-2 inline-flex items-center gap-2 font-medium text-primary underline underline-offset-2"
                    >
                      <Phone className="size-4" />
                      {selected.contact_phone}
                    </a>
                  ) : (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Nomor HP belum tercatat untuk proposal lama ini.
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    Hubungi investor untuk membahas dan mencocokkan rencana kerja sama.
                  </p>
                </div>
                {selected.latest_status_note && (
                  <div className="mt-4 rounded-xl border border-border p-4">
                    <p className="text-sm font-semibold">
                      {selected.status === "completed"
                        ? "Laporan penyelesaian"
                        : "Catatan terakhir"}
                    </p>
                    <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
                      {selected.latest_status_note}
                    </p>
                  </div>
                )}
                <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                  {selected.status === "submitted" && (
                    <Button
                      variant="outline"
                      disabled={saving}
                      onClick={() => void updateStatus("under_review")}
                    >
                      Tandai sedang ditinjau
                    </Button>
                  )}
                  {CAN_APPROVE.includes(selected.status) && (
                    <Button disabled={saving} onClick={() => void updateStatus("accepted")}>
                      <Check className="size-4" />
                      Setujui kerja sama
                    </Button>
                  )}
                  {CAN_REJECT.includes(selected.status) && (
                    <Button
                      variant="destructive"
                      disabled={saving}
                      onClick={() => void updateStatus("rejected")}
                    >
                      Tolak proposal
                    </Button>
                  )}
                  {selected.status === "accepted" &&
                    selected.opportunity_status === "published" && (
                      <Button
                        variant="outline"
                        disabled={saving}
                        onClick={() => void closeOpportunity()}
                      >
                        <Archive className="size-4" />
                        Tutup peluang investasi
                      </Button>
                    )}
                  {selected.opportunity_status === "closed" && (
                    <span className="inline-flex items-center rounded-full bg-secondary px-3 py-2 text-sm font-medium">
                      Peluang sudah ditutup dan tampil di halaman umum
                    </span>
                  )}
                </div>
                {selected.status === "accepted" && (
                  <form
                    className="mt-5 space-y-3 border-t border-border pt-4"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void updateStatus("completed", report);
                    }}
                  >
                    <FormTextarea
                      label="Laporan hasil kerja sama"
                      required
                      value={report}
                      onChange={(event) => setReport(event.target.value)}
                      placeholder="Catat hasil kesepakatan atau pelaksanaan investasi, misalnya tanggal selesai dan hasil yang dicapai."
                      rows={4}
                    />
                    <Button type="submit" disabled={saving || !report.trim()}>
                      Tandai investasi selesai
                    </Button>
                  </form>
                )}
              </Panel>
            </div>
          )}
        </div>
      )}
      <Dialog
        open={openedDocument !== null}
        onOpenChange={(open) => {
          if (!open) setOpenedDocument(null);
        }}
      >
        <DialogContent className="grid-rows-[auto_auto_minmax(0,1fr)_auto] overflow-hidden h-[90dvh] w-[calc(100%-1rem)] max-w-5xl">
          <DialogTitle>Dokumen pendukung</DialogTitle>
          <DialogDescription>{openedDocument?.fileName}</DialogDescription>
          {openedDocument?.contentType === "application/pdf" ? (
            <iframe
              title={openedDocument.fileName}
              src={openedDocument.url}
              className="h-full min-h-0 w-full rounded-lg border border-border"
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              Pratinjau tidak tersedia untuk format ini. Unduh berkas untuk membukanya.
            </p>
          )}
          {openedDocument && (
            <a
              href={openedDocument.url}
              download={openedDocument.fileName}
              className="inline-flex w-fit items-center gap-2 text-sm font-medium text-primary underline"
            >
              <Download className="size-4" /> Unduh dokumen
            </a>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
