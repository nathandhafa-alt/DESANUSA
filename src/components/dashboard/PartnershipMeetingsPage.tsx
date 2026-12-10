import { useCallback, useEffect, useState } from "react";
import { CalendarDays, MessageCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/States";
import { FormInput, FormSelect, FormTextarea } from "@/components/forms/Fields";
import { PageHeader, Panel } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  desanusaService,
  type ApiInvestmentSubmission,
  type ApiMeetingStatus,
  type ApiPartnershipMeeting,
} from "@/services/desanusaService";
import { waktu } from "@/utils/format";

const MEETING_STATUS: Record<ApiMeetingStatus, string> = {
  proposed: "Menunggu konfirmasi desa",
  confirmed: "Dikonfirmasi",
  rescheduled: "Dijadwalkan ulang",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

function whatsappUrl(phone?: string | null) {
  const digits = phone?.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : null;
}

export function PartnershipMeetingsPage() {
  const { user } = useAuth();
  const isInvestor = user?.role === "mitra";
  const [meetings, setMeetings] = useState<ApiPartnershipMeeting[]>([]);
  const [submissions, setSubmissions] = useState<ApiInvestmentSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [submissionId, setSubmissionId] = useState("");
  const [title, setTitle] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [location, setLocation] = useState("");
  const [agenda, setAgenda] = useState("");
  const [reschedules, setReschedules] = useState<Record<string, string>>({});

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [meetingRows, proposalRows] = await Promise.all([
        desanusaService.getPartnershipMeetings(),
        isInvestor ? desanusaService.getInvestmentSubmissions() : Promise.resolve([]),
      ]);
      setMeetings(meetingRows);
      setSubmissions(proposalRows);
      setSubmissionId((current) => current || String(proposalRows[0]?.id ?? ""));
      setReschedules(
        Object.fromEntries(
          meetingRows.map((meeting) => [
            String(meeting.id),
            meeting.scheduled_at.replace(" ", "T").slice(0, 16),
          ]),
        ),
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Jadwal pertemuan tidak dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, [isInvestor]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!user || (user.role !== "mitra" && user.role !== "desa" && user.role !== "super")) {
    return null;
  }

  const eligibleSubmissions = submissions.filter(
    (submission) => !["rejected", "withdrawn", "completed"].includes(submission.status),
  );

  async function proposeMeeting(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!submissionId) return;
    setSaving(true);
    try {
      await desanusaService.proposePartnershipMeeting(submissionId, {
        title,
        scheduled_at: scheduledAt,
        location_or_link: location,
        agenda,
      });
      toast.success(
        "Usulan jadwal dikirim ke admin desa. Koordinasi dapat dilanjutkan lewat WhatsApp.",
      );
      setTitle("");
      setScheduledAt("");
      setLocation("");
      setAgenda("");
      await refresh();
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Usulan jadwal gagal dikirim.");
    } finally {
      setSaving(false);
    }
  }

  async function updateMeeting(
    meeting: ApiPartnershipMeeting,
    status: ApiMeetingStatus,
    reschedule = false,
  ) {
    setSaving(true);
    try {
      await desanusaService.updatePartnershipMeeting(String(meeting.id), {
        status,
        ...(reschedule ? { scheduled_at: reschedules[String(meeting.id)] } : {}),
      });
      toast.success(`Jadwal diperbarui: ${MEETING_STATUS[status]}.`);
      await refresh();
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Jadwal gagal diperbarui.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Jadwal Pertemuan"
        description={
          isInvestor
            ? "Usulkan waktu pertemuan setelah berkoordinasi melalui WhatsApp. Admin desa akan mengonfirmasi jadwal."
            : "Konfirmasi atau jadwalkan ulang usulan pertemuan investor setelah berkoordinasi."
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
          Jadwal gagal dimuat dari server: {error}
        </p>
      )}

      {isInvestor && eligibleSubmissions.length > 0 && (
        <Panel className="mb-5">
          <h2 className="font-semibold">Usulkan pertemuan</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Cantumkan jadwal yang sudah dibicarakan melalui WhatsApp.
          </p>
          <form
            className="mt-4 grid gap-4 sm:grid-cols-2"
            onSubmit={(event) => void proposeMeeting(event)}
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
              label="Judul pertemuan"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <FormInput
              label="Waktu pertemuan"
              type="datetime-local"
              required
              value={scheduledAt}
              onChange={(event) => setScheduledAt(event.target.value)}
            />
            <FormInput
              label="Lokasi atau tautan WhatsApp"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Contoh: Kantor desa atau tautan panggilan"
            />
            <FormTextarea
              label="Agenda"
              wrapClassName="sm:col-span-2"
              value={agenda}
              onChange={(event) => setAgenda(event.target.value)}
              rows={3}
            />
            <div className="sm:col-span-2">
              <Button type="submit" disabled={saving || !scheduledAt}>
                Ajukan jadwal
              </Button>
            </div>
          </form>
        </Panel>
      )}

      {loading && meetings.length === 0 ? (
        <EmptyState title="Memuat jadwal…" description="Mengambil agenda kemitraan." />
      ) : meetings.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Belum ada jadwal pertemuan"
          description={
            isInvestor
              ? "Usulkan jadwal pertemuan untuk proposal Anda."
              : "Usulan investor akan tampil di sini."
          }
        />
      ) : (
        <div className="space-y-4">
          {meetings.map((meeting) => {
            const whatsapp = whatsappUrl(meeting.contact_phone);
            return (
              <Panel key={meeting.id}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="font-semibold">{meeting.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {meeting.proposal_title} · {meeting.opportunity_title} ·{" "}
                      {meeting.village_name}
                    </p>
                    <p className="mt-2 text-sm font-medium">{waktu(meeting.scheduled_at)}</p>
                  </div>
                  <span className="w-fit rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                    {MEETING_STATUS[meeting.status]}
                  </span>
                </div>
                {meeting.agenda && (
                  <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">
                    {meeting.agenda}
                  </p>
                )}
                {meeting.location_or_link && (
                  <p className="mt-2 text-sm">
                    Lokasi/tautan:{" "}
                    {meeting.location_or_link.startsWith("http") ? (
                      <a
                        className="text-primary underline"
                        href={meeting.location_or_link}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {meeting.location_or_link}
                      </a>
                    ) : (
                      meeting.location_or_link
                    )}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-border pt-4">
                  {whatsapp && (
                    <Button variant="outline" asChild>
                      <a href={whatsapp} target="_blank" rel="noreferrer">
                        <MessageCircle className="size-4" />
                        Hubungi via WhatsApp
                      </a>
                    </Button>
                  )}
                  {!isInvestor && meeting.status === "proposed" && (
                    <>
                      <Button
                        disabled={saving}
                        onClick={() => void updateMeeting(meeting, "confirmed")}
                      >
                        Konfirmasi jadwal
                      </Button>
                      <FormInput
                        aria-label="Waktu baru"
                        type="datetime-local"
                        value={reschedules[String(meeting.id)] ?? ""}
                        onChange={(event) =>
                          setReschedules((current) => ({
                            ...current,
                            [String(meeting.id)]: event.target.value,
                          }))
                        }
                      />
                      <Button
                        variant="outline"
                        disabled={saving || !reschedules[String(meeting.id)]}
                        onClick={() => void updateMeeting(meeting, "rescheduled", true)}
                      >
                        Ubah jadwal
                      </Button>
                      <Button
                        variant="ghost"
                        disabled={saving}
                        onClick={() => void updateMeeting(meeting, "cancelled")}
                      >
                        Tolak usulan
                      </Button>
                    </>
                  )}
                  {!isInvestor && ["confirmed", "rescheduled"].includes(meeting.status) && (
                    <Button
                      variant="outline"
                      disabled={saving}
                      onClick={() => void updateMeeting(meeting, "completed")}
                    >
                      Tandai pertemuan selesai
                    </Button>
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
