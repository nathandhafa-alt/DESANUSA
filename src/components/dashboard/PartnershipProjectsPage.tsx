import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Briefcase, MessageCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/States";
import { FormInput, FormSelect, FormTextarea } from "@/components/forms/Fields";
import { PageHeader, Panel } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  desanusaService,
  type ApiInvestmentSubmission,
  type ApiPartnershipProject,
  type ApiProjectStatus,
} from "@/services/desanusaService";

const PROJECT_STATUS: Record<ApiProjectStatus, string> = {
  planning: "Perencanaan",
  in_progress: "Berjalan",
  on_hold: "Ditunda",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

interface ProjectDraft {
  title: string;
  description: string;
  start_date: string;
  target_end_date: string;
  status: ApiProjectStatus;
}

function whatsappUrl(phone?: string | null) {
  const digits = phone?.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : null;
}

export function PartnershipProjectsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "desa" || user?.role === "super";
  const [projects, setProjects] = useState<ApiPartnershipProject[]>([]);
  const [submissions, setSubmissions] = useState<ApiInvestmentSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [submissionId, setSubmissionId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [targetEndDate, setTargetEndDate] = useState("");
  const [duration, setDuration] = useState("");
  const [drafts, setDrafts] = useState<Record<string, ProjectDraft>>({});

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [projectRows, proposalRows] = await Promise.all([
        desanusaService.getPartnershipProjects(),
        isAdmin ? desanusaService.getInvestmentSubmissions() : Promise.resolve([]),
      ]);
      setProjects(projectRows);
      setSubmissions(proposalRows);
      setSubmissionId(
        (current) =>
          current || String(proposalRows.find((row) => row.status === "accepted")?.id ?? ""),
      );
      setDrafts(
        Object.fromEntries(
          projectRows.map((project) => [
            String(project.id),
            {
              title: project.title,
              description: project.description ?? "",
              start_date: project.start_date ?? "",
              target_end_date: project.target_end_date ?? "",
              status: project.status,
            },
          ]),
        ),
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Proyek kemitraan tidak dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!user || (user.role !== "mitra" && user.role !== "desa" && user.role !== "super")) {
    return null;
  }

  const projectSubmissionIds = new Set(projects.map((project) => String(project.submission_id)));
  const eligibleSubmissions = submissions.filter(
    (submission) =>
      submission.status === "accepted" && !projectSubmissionIds.has(String(submission.id)),
  );

  async function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!submissionId) return;
    setSaving(true);
    try {
      await desanusaService.createPartnershipProject(submissionId, {
        title,
        description,
        start_date: startDate || undefined,
        target_end_date: targetEndDate || undefined,
        duration_period: duration,
      });
      toast.success("Proyek kemitraan berhasil dibuat.");
      setTitle("");
      setDescription("");
      setStartDate("");
      setTargetEndDate("");
      setDuration("");
      await refresh();
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Proyek gagal dibuat.");
    } finally {
      setSaving(false);
    }
  }

  async function updateProject(project: ApiPartnershipProject) {
    const draft = drafts[String(project.id)];
    if (!draft) return;
    setSaving(true);
    try {
      await desanusaService.updatePartnershipProject(String(project.id), {
        ...draft,
        start_date: draft.start_date || null,
        target_end_date: draft.target_end_date || null,
      });
      toast.success("Perubahan proyek berhasil disimpan.");
      await refresh();
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Perubahan proyek gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  function changeDraft(projectId: string, patch: Partial<ProjectDraft>) {
    setDrafts((current) => ({
      ...current,
      [projectId]: { ...current[projectId], ...patch },
    }));
  }

  return (
    <>
      <PageHeader
        title="Proyek Kemitraan"
        description={
          isAdmin
            ? "Buat proyek dari proposal yang disetujui dan perbarui status serta jadwal pelaksanaannya."
            : "Lihat proyek kerja sama yang dikelola admin desa. Koordinasi dengan mitra desa dapat dilanjutkan melalui WhatsApp."
        }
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
          Proyek gagal dimuat dari server: {error}
        </p>
      )}

      {isAdmin && eligibleSubmissions.length > 0 && (
        <Panel className="mb-5">
          <h2 className="font-semibold">Buat proyek dari proposal disetujui</h2>
          <form
            className="mt-4 grid gap-4 sm:grid-cols-2"
            onSubmit={(event) => void createProject(event)}
          >
            <FormSelect
              label="Proposal"
              value={submissionId}
              onChange={(event) => setSubmissionId(event.target.value)}
              options={eligibleSubmissions.map((submission) => ({
                value: String(submission.id),
                label: `${submission.proposal_title} · ${submission.village_name || "Desa"}`,
              }))}
            />
            <FormInput
              label="Nama proyek"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <FormInput
              label="Tanggal mulai"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
            <FormInput
              label="Target selesai"
              type="date"
              value={targetEndDate}
              onChange={(event) => setTargetEndDate(event.target.value)}
            />
            <FormInput
              label="Jangka waktu kerja sama"
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              placeholder="Contoh: 2 tahun"
            />
            <FormTextarea
              label="Deskripsi proyek"
              wrapClassName="sm:col-span-2"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
            />
            <div className="sm:col-span-2">
              <Button type="submit" disabled={saving || !submissionId || !title.trim()}>
                Buat proyek
              </Button>
            </div>
          </form>
        </Panel>
      )}

      {loading && projects.length === 0 ? (
        <EmptyState title="Memuat proyek…" description="Mengambil data proyek kemitraan." />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="Belum ada proyek kemitraan"
          description={
            isAdmin
              ? "Buat proyek setelah proposal investor disetujui."
              : "Proyek dari proposal yang disetujui akan tampil di sini."
          }
        />
      ) : (
        <div className="space-y-4">
          {projects.map((project) => {
            const draft = drafts[String(project.id)];
            const whatsapp = whatsappUrl(project.contact_phone);
            return (
              <Panel key={project.id}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="font-semibold">{project.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {project.proposal_title} · {project.opportunity_title} ·{" "}
                      {project.village_name}
                    </p>
                    {project.description && (
                      <p className="mt-3 whitespace-pre-line text-sm">{project.description}</p>
                    )}
                    <p className="mt-2 text-xs text-muted-foreground">
                      {project.start_date || "Tanggal mulai belum ditentukan"} · target{" "}
                      {project.target_end_date || "belum ditentukan"}
                      {project.duration_period ? ` · ${project.duration_period}` : ""}
                    </p>
                  </div>
                  <span className="w-fit rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                    {PROJECT_STATUS[project.status]}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                  {whatsapp && (
                    <Button variant="outline" asChild>
                      <a href={whatsapp} target="_blank" rel="noreferrer">
                        <MessageCircle className="size-4" />
                        Hubungi via WhatsApp
                      </a>
                    </Button>
                  )}
                  {isAdmin && draft && (
                    <details className="w-full">
                      <summary className="cursor-pointer text-sm font-medium text-primary">
                        Kelola proyek
                      </summary>
                      <form
                        className="mt-4 grid gap-4 sm:grid-cols-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          void updateProject(project);
                        }}
                      >
                        <FormInput
                          label="Nama proyek"
                          required
                          value={draft.title}
                          onChange={(event) =>
                            changeDraft(String(project.id), { title: event.target.value })
                          }
                        />
                        <FormSelect
                          label="Status"
                          value={draft.status}
                          onChange={(event) =>
                            changeDraft(String(project.id), {
                              status: event.target.value as ApiProjectStatus,
                            })
                          }
                          options={Object.entries(PROJECT_STATUS).map(([value, label]) => ({
                            value,
                            label,
                          }))}
                        />
                        <FormInput
                          label="Tanggal mulai"
                          type="date"
                          value={draft.start_date}
                          onChange={(event) =>
                            changeDraft(String(project.id), { start_date: event.target.value })
                          }
                        />
                        <FormInput
                          label="Target selesai"
                          type="date"
                          value={draft.target_end_date}
                          onChange={(event) =>
                            changeDraft(String(project.id), { target_end_date: event.target.value })
                          }
                        />
                        <FormTextarea
                          label="Deskripsi"
                          wrapClassName="sm:col-span-2"
                          value={draft.description}
                          onChange={(event) =>
                            changeDraft(String(project.id), { description: event.target.value })
                          }
                          rows={3}
                        />
                        <div className="sm:col-span-2">
                          <Button type="submit" disabled={saving}>
                            Simpan perubahan
                          </Button>
                        </div>
                      </form>
                    </details>
                  )}
                </div>
              </Panel>
            );
          })}
        </div>
      )}
    </>
  );
}
