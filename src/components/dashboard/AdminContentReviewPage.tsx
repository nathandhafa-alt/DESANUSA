import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ClipboardCheck, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { DataTable, type Column } from "@/components/common/DataTable";
import { Photo } from "@/components/common/Photo";
import { EmptyState } from "@/components/common/States";
import { PageHeader, Panel } from "@/components/dashboard/PageHeader";
import { FormInput, FormTextarea } from "@/components/forms/Fields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { apiFetch, ApiException } from "@/lib/api";
import { publicImageUrl } from "@/services/villageData";
import { tanggal } from "@/utils/format";
import { notifyVillageDataChanged } from "@/services/villageData";

type SubmissionType =
  | "profil_desa"
  | "pendaftaran_desa"
  | "potensi"
  | "destinasi"
  | "umkm"
  | "peluang"
  | "berita"
  | "pengumuman"
  | "agenda";

interface ReviewSubmission {
  id: string;
  type: SubmissionType;
  title: string;
  village_name: string;
  village_id: number;
  status: string;
  created_at: string;
  content: Record<string, unknown>;
}

interface IssuedVillageAccount {
  email: string;
  temporary_password: string;
}

interface SubmissionResponse {
  success: boolean;
  data: ReviewSubmission[];
}

interface ReviewResponse {
  success: boolean;
  message?: string;
  data?: {
    account?: IssuedVillageAccount;
  };
}

const typeLabels: Record<SubmissionType, string> = {
  profil_desa: "Profil desa",
  pendaftaran_desa: "Pengajuan akun desa",
  potensi: "Potensi",
  destinasi: "Destinasi",
  umkm: "UMKM",
  peluang: "Peluang investasi",
  berita: "Berita",
  pengumuman: "Pengumuman",
  agenda: "Agenda",
};

const detailFields: { key: string; label: string }[] = [
  { key: "history", label: "Sejarah" },
  { key: "village_name", label: "Usulan nama desa" },
  { key: "village_code", label: "Kode desa" },
  { key: "requester_name", label: "Pengaju" },
  { key: "requester_email", label: "Email pengaju" },
  { key: "requester_phone", label: "Telepon pengaju" },
  { key: "representative_position", label: "Jabatan pengaju" },
  { key: "province_name", label: "Provinsi" },
  { key: "regency_name", label: "Kabupaten/Kota" },
  { key: "district_name", label: "Kecamatan" },
  { key: "vision", label: "Visi" },
  { key: "mission", label: "Misi" },
  { key: "description", label: "Deskripsi" },
  { key: "submission_note", label: "Pesan dari desa" },
  { key: "summary", label: "Ringkasan" },
  { key: "content", label: "Isi konten" },
  { key: "category", label: "Kategori" },
  { key: "current_condition", label: "Kondisi saat ini" },
  { key: "development_needs", label: "Kebutuhan pengembangan" },
  { key: "cooperation_scheme", label: "Skema kerja sama" },
  { key: "estimated_cost", label: "Estimasi biaya" },
  { key: "address", label: "Alamat" },
  { key: "population_count", label: "Jumlah penduduk" },
  { key: "area_hectares", label: "Luas wilayah (hektare)" },
  { key: "latitude", label: "Latitude" },
  { key: "longitude", label: "Longitude" },
];

export function AdminContentReviewPage() {
  const [submissions, setSubmissions] = useState<ReviewSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<ReviewSubmission | null>(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [issuedAccount, setIssuedAccount] = useState<IssuedVillageAccount | null>(null);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    setLoading(true);
    setError("");
    try {
      const response = await apiFetch<SubmissionResponse>("/admin/content-submissions");
      if (!response.success || !Array.isArray(response.data)) {
        throw new ApiException("Server tidak mengembalikan daftar konten.", 502);
      }
      if (requestId.current === currentRequestId) setSubmissions(response.data);
    } catch (reason) {
      if (requestId.current === currentRequestId) {
        setError(
          reason instanceof Error ? reason.message : "Daftar persetujuan tidak dapat dimuat.",
        );
      }
    } finally {
      if (requestId.current === currentRequestId) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const refreshWhenActive = () => {
      if (document.visibilityState === "visible") void load();
    };
    const timer = window.setInterval(refreshWhenActive, 30_000);
    window.addEventListener("focus", refreshWhenActive);
    document.addEventListener("visibilitychange", refreshWhenActive);
    return () => {
      requestId.current += 1;
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshWhenActive);
      document.removeEventListener("visibilitychange", refreshWhenActive);
    };
  }, [load]);

  async function review(decision: "approve" | "reject") {
    if (!selected) return;
    if (decision === "reject" && !notes.trim()) {
      toast.error("Tuliskan catatan agar desa mengetahui alasan penolakan.");
      return;
    }
    setSaving(true);
    try {
      const response = await apiFetch<ReviewResponse>(
        `/admin/content-submissions/${selected.type}/${selected.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ decision, notes: notes.trim() || null }),
        },
      );
      if (response.data?.account) setIssuedAccount(response.data.account);
      toast.success(
        decision === "approve"
          ? selected.type === "pendaftaran_desa"
            ? "Pengajuan disetujui dan akun admin desa berhasil dibuat."
            : "Konten disetujui dan dipublikasikan."
          : "Konten ditolak dan catatan dikirim.",
      );
      if (
        [
          "profil_desa",
          "pendaftaran_desa",
          "potensi",
          "destinasi",
          "umkm",
          "peluang",
          "berita",
        ].includes(selected.type) &&
        decision === "approve"
      ) {
        notifyVillageDataChanged();
      }
      setSelected(null);
      setNotes("");
      await load();
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Konten gagal diproses.");
    } finally {
      setSaving(false);
    }
  }

  const columns: Column<ReviewSubmission>[] = [
    {
      key: "title",
      label: "Konten",
      render: (submission) => (
        <div>
          <p className="font-semibold">{submission.title || "Profil desa"}</p>
          <p className="text-xs text-muted-foreground">{typeLabels[submission.type]}</p>
        </div>
      ),
    },
    { key: "village_name", label: "Desa", render: (submission) => submission.village_name },
    {
      key: "created_at",
      label: "Diajukan",
      render: (submission) => (
        <span className="text-xs text-muted-foreground">{tanggal(submission.created_at)}</span>
      ),
    },
    {
      key: "actions",
      label: "Tindakan",
      render: (submission) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setSelected(submission);
            setNotes("");
          }}
        >
          <ClipboardCheck /> Tinjau
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Persetujuan konten dan akun desa"
        description="Tinjau konten desa dan pengajuan akun. Akun admin desa hanya dibuat setelah Super Admin menyetujui pengajuan."
        actions={
          <Button variant="outline" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={loading ? "animate-spin" : ""} /> Muat ulang
          </Button>
        }
      />
      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          Gagal memuat antrean persetujuan: {error}
        </p>
      ) : loading && submissions.length === 0 ? (
        <EmptyState title="Memuat antrean…" description="Mengambil konten dari database." />
      ) : submissions.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="Tidak ada konten menunggu"
          description="Antrean persetujuan dalam cakupan Anda sudah kosong."
        />
      ) : (
        <Panel title={`${submissions.length.toLocaleString("id-ID")} konten menunggu`}>
          <DataTable
            rows={submissions}
            columns={columns}
            searchText={(submission) =>
              `${submission.title} ${submission.village_name} ${typeLabels[submission.type]}`
            }
            searchPlaceholder="Cari konten atau desa…"
            pageSize={10}
          />
        </Panel>
      )}
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open && !saving) {
            setSelected(null);
            setNotes("");
          }
        }}
      >
        <DialogContent className="w-[calc(100%-1.5rem)] rounded-3xl sm:max-w-lg">
          <DialogTitle>Tinjau pengajuan</DialogTitle>
          <DialogDescription>
            {selected
              ? `${typeLabels[selected.type]} · ${selected.village_name} · ${selected.title || "Profil desa"}`
              : ""}
          </DialogDescription>
          {selected && (
            <div className="max-h-56 space-y-3 overflow-y-auto rounded-2xl bg-muted/50 p-4 text-sm">
              {publicImageUrl(selected.content.image) && (
                <div className="aspect-video w-full overflow-hidden rounded-xl border border-border">
                  <Photo
                    src={publicImageUrl(selected.content.image)}
                    alt={`Foto ${selected.title}`}
                  />
                </div>
              )}
              {typeof selected.content.maps_url === "string" && selected.content.maps_url && (
                <a
                  href={selected.content.maps_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex font-medium text-primary underline"
                >
                  Buka lokasi pengajuan di Google Maps
                </a>
              )}
              {detailFields.map(({ key, label }) => {
                const value = selected.content[key];
                if (typeof value !== "string" && typeof value !== "number") return null;
                if (!String(value).trim()) return null;
                return (
                  <div key={key}>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {label}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap">{String(value)}</p>
                  </div>
                );
              })}
            </div>
          )}
          <FormTextarea
            label="Catatan untuk desa"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Berikan alasan bila konten ditolak."
            help="Wajib diisi untuk penolakan."
          />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              disabled={saving || !notes.trim()}
              onClick={() => void review("reject")}
            >
              <X /> Tolak & arsipkan
            </Button>
            <Button disabled={saving} onClick={() => void review("approve")}>
              <Check />{" "}
              {selected?.type === "pendaftaran_desa"
                ? "Setujui & buat akun"
                : "Setujui & publikasikan"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog
        open={issuedAccount !== null}
        onOpenChange={(open) => {
          if (!open) setIssuedAccount(null);
        }}
      >
        <DialogContent className="w-[calc(100%-1.5rem)] rounded-3xl sm:max-w-lg">
          <DialogTitle>Akun admin desa berhasil dibuat</DialogTitle>
          <DialogDescription>
            Sampaikan kata sandi sementara ini kepada perwakilan melalui jalur pribadi. Kata sandi
            hanya ditampilkan pada kesempatan ini dan wajib diganti saat pertama kali masuk.
          </DialogDescription>
          {issuedAccount && (
            <div className="space-y-4">
              <FormInput label="Email akun desa" value={issuedAccount.email} readOnly />
              <FormInput
                label="Kata sandi sementara"
                value={issuedAccount.temporary_password}
                readOnly
                autoComplete="off"
              />
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button variant="outline" onClick={() => setIssuedAccount(null)}>
                  Selesai
                </Button>
                <Button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(issuedAccount.temporary_password);
                      toast.success("Kata sandi sementara disalin.");
                    } catch {
                      toast.error("Kata sandi tidak dapat disalin. Salin secara manual.");
                    }
                  }}
                >
                  Salin kata sandi
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
