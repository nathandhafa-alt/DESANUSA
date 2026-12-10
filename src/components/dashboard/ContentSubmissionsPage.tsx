import { useRef, useState, type FormEvent } from "react";
import {
  ClipboardCheck,
  Eye,
  FilePlus2,
  ImagePlus,
  Pencil,
  RotateCcw,
  Send,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { DataTable, type Column } from "@/components/common/DataTable";
import { Photo } from "@/components/common/Photo";
import { PageHeader, Panel } from "@/components/dashboard/PageHeader";
import { FormInput, FormSelect, FormTextarea } from "@/components/forms/Fields";
import { readImageAsDataUrl } from "@/components/forms/FileUpload";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/use-auth";
import { imageLabels } from "@/data/mock/images";
import { db, useDb } from "@/services/store";
import type { ContentSubmission, ContentSubmissionStatus, Tourism } from "@/types";
import {
  resubmitContentSubmission,
  reviewContentSubmission,
  submitContentSubmission,
} from "@/services/workflows";
import { tanggal } from "@/utils/format";

const STATUS_LABEL: Record<ContentSubmissionStatus, string> = {
  "menunggu-provinsi": "Menunggu Provinsi",
  disetujui: "Disetujui",
  ditolak: "Perlu perbaikan",
};

const OPERATION_LABEL = {
  create: "Tambah",
  update: "Ubah",
  delete: "Hapus",
};

const TOURISM_CATEGORIES = ["Alam", "Budaya", "Edukasi", "Bahari", "Kuliner"];
const UMKM_CATEGORIES = ["Kuliner", "Kerajinan", "Pertanian", "Jasa", "Produk olahan"];

function ContentReviewDialog({
  submission,
  open,
  onOpenChange,
  canReview,
}: {
  submission: ContentSubmission | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canReview: boolean;
}) {
  const { user } = useAuth();
  const [note, setNote] = useState("");

  function review(decision: "approve" | "reject") {
    if (!user || !submission) return;
    try {
      reviewContentSubmission(user, submission.id, decision, note);
      toast.success(
        decision === "approve"
          ? "Pengajuan disetujui dan perubahan diterapkan ke katalog."
          : "Pengajuan ditolak dan catatan dikirim ke desa.",
      );
      setNote("");
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Pengajuan gagal diproses.");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setNote("");
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-3xl p-5 sm:max-w-xl sm:p-6">
        {submission && (
          <>
            <DialogTitle>{submission.data.name}</DialogTitle>
            <DialogDescription>
              {OPERATION_LABEL[submission.operation]}{" "}
              {submission.kind === "wisata" ? "Wisata" : "UMKM"} ·{" "}
              {db.find("villages", submission.villageId)?.name ?? "Desa"} ·{" "}
              {STATUS_LABEL[submission.status]}
            </DialogDescription>
            <div className="space-y-3 rounded-2xl bg-muted/50 p-4 text-sm">
              {submission.kind === "wisata" && (
                <div className="aspect-video overflow-hidden rounded-xl border border-border bg-muted">
                  <Photo src={submission.data.image} alt={`Foto ${submission.data.name}`} />
                </div>
              )}
              <p>
                <span className="font-semibold">Catatan pengajuan:</span>{" "}
                {submission.requestNote || "Pengajuan konten baru."}
              </p>
              <p>{submission.data.description}</p>
              <p>
                <span className="font-semibold">Kategori:</span> {submission.data.category}
              </p>
              {submission.kind === "wisata" ? (
                <>
                  <p>
                    <span className="font-semibold">Jam buka:</span> {submission.data.hours}
                  </p>
                  <p>
                    <span className="font-semibold">Tiket:</span> {submission.data.ticket}
                  </p>
                  <p>
                    <span className="font-semibold">Fasilitas:</span>{" "}
                    {submission.data.facilities.join(", ") || "Belum dicantumkan"}
                  </p>
                  <p>
                    <span className="font-semibold">Aksesibilitas:</span>{" "}
                    {submission.data.accessibility}
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <span className="font-semibold">Pemilik:</span> {submission.data.owner}
                  </p>
                  <p>
                    <span className="font-semibold">WhatsApp:</span> {submission.data.whatsapp}
                  </p>
                  <p>
                    <span className="font-semibold">Alamat:</span> {submission.data.address}
                  </p>
                </>
              )}
              <p className="border-t border-border pt-3 text-xs text-muted-foreground">
                Diajukan oleh {submission.submitterName} pada {tanggal(submission.createdAt)}.
              </p>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">Riwayat pemeriksaan</p>
              <ol className="space-y-2 border-l border-border pl-4">
                {submission.history.map((entry, index) => (
                  <li key={`${entry.date}-${index}`} className="text-xs">
                    <p className="font-semibold">
                      {entry.status} · {entry.actorName}
                    </p>
                    <p className="mt-0.5 text-muted-foreground">{entry.note}</p>
                    <p className="mt-0.5 text-muted-foreground">{tanggal(entry.date)}</p>
                  </li>
                ))}
              </ol>
            </div>
            {canReview && (
              <>
                <FormTextarea
                  label="Catatan untuk desa"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Catatan persetujuan atau alasan penolakan"
                  help="Wajib diisi jika pengajuan ditolak."
                />
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <Button
                    variant="outline"
                    disabled={!note.trim()}
                    onClick={() => review("reject")}
                  >
                    Tolak & beri catatan
                  </Button>
                  <Button onClick={() => review("approve")}>
                    <ClipboardCheck className="size-4" /> Setujui & terapkan
                  </Button>
                </div>
              </>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function ContentSubmissionsPage() {
  const state = useDb();
  const { user } = useAuth();
  const [kind, setKind] = useState<"wisata" | "umkm">("wisata");
  const [name, setName] = useState("");
  const [category, setCategory] = useState(TOURISM_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("kemuning");
  const [uploadedImage, setUploadedImage] = useState("");
  const [readingImage, setReadingImage] = useState(false);
  const imageInput = useRef<HTMLInputElement>(null);
  const [hours, setHours] = useState("");
  const [ticket, setTicket] = useState("");
  const [facilities, setFacilities] = useState("");
  const [accessibility, setAccessibility] = useState("");
  const [owner, setOwner] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [address, setAddress] = useState("");
  const [operation, setOperation] = useState<"create" | "update" | "delete">("create");
  const [targetId, setTargetId] = useState<string | null>(null);
  const [requestNote, setRequestNote] = useState("");
  const [editingSubmissionId, setEditingSubmissionId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Tourism | null>(null);
  const [deleteNote, setDeleteNote] = useState("");
  const [selected, setSelected] = useState<ContentSubmission | null>(null);

  if (!user) return null;

  const isVillageAdmin = user.role === "desa";
  const reviewRole = user.role === "provinsi";
  const village = user.villageId
    ? state.villages.find((entry) => entry.id === user.villageId)
    : undefined;
  const submissions = state.contentSubmissions
    .filter((submission) => {
      if (user.role === "desa") return submission.villageId === user.villageId;
      if (user.role === "provinsi") return submission.status === "menunggu-provinsi";
      return false;
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const villageTourism = state.tourism.filter((item) => item.villageId === user.villageId);
  const pendingTourismChanges = new Set(
    state.contentSubmissions
      .filter(
        (submission) => submission.kind === "wisata" && submission.status === "menunggu-provinsi",
      )
      .map((submission) => submission.targetId),
  );

  function clearForm() {
    setKind("wisata");
    setCategory(TOURISM_CATEGORIES[0]);
    setImage("kemuning");
    setUploadedImage("");
    setName("");
    setDescription("");
    setHours("");
    setTicket("");
    setFacilities("");
    setAccessibility("");
    setOwner("");
    setWhatsapp("");
    setAddress("");
    setOperation("create");
    setTargetId(null);
    setRequestNote("");
    setEditingSubmissionId(null);
    setFormOpen(false);
  }

  function startCreate() {
    clearForm();
    setFormOpen(true);
  }

  function startListingEdit(item: Tourism) {
    setOperation("update");
    setTargetId(item.id);
    setEditingSubmissionId(null);
    setKind("wisata");
    setCategory(item.category);
    setName(item.name);
    setDescription(item.description);
    setImage(item.image);
    setUploadedImage("");
    setHours(item.hours);
    setTicket(item.ticket);
    setFacilities(item.facilities.join(", "));
    setAccessibility(item.accessibility);
    setRequestNote("");
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startCorrection(submission: ContentSubmission) {
    setEditingSubmissionId(submission.id);
    setOperation(submission.operation);
    setTargetId(submission.targetId);
    setRequestNote(submission.requestNote);
    setKind(submission.kind);
    setName(submission.data.name);
    setCategory(submission.data.category);
    setDescription(submission.data.description);
    setImage(submission.data.image);
    setUploadedImage(
      submission.kind === "wisata" && submission.operation === "create"
        ? submission.data.image
        : "",
    );
    if (submission.kind === "wisata") {
      setHours(submission.data.hours);
      setTicket(submission.data.ticket);
      setFacilities(submission.data.facilities.join(", "));
      setAccessibility(submission.data.accessibility);
    } else {
      setOwner(submission.data.owner);
      setWhatsapp(submission.data.whatsapp);
      setAddress(submission.data.address);
    }
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function submitDeleteRequest() {
    if (!user || !deleteTarget) return;
    try {
      submitContentSubmission(user, {
        kind: "wisata",
        operation: "delete",
        targetId: deleteTarget.id,
        requestNote: deleteNote,
        data: {
          name: deleteTarget.name,
          category: deleteTarget.category,
          description: deleteTarget.description,
          image: deleteTarget.image,
          hours: deleteTarget.hours,
          ticket: deleteTarget.ticket,
          facilities: deleteTarget.facilities,
          accessibility: deleteTarget.accessibility,
        },
      });
      toast.success("Permintaan penghapusan dikirim ke Provinsi untuk ditinjau.");
      setDeleteTarget(null);
      setDeleteNote("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Permintaan penghapusan gagal dikirim.");
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const requestInfo = {
        operation,
        ...(targetId ? { targetId } : {}),
        requestNote,
      };
      if (kind === "wisata") {
        if (operation === "create" && !uploadedImage.startsWith("data:image/")) {
          throw new Error("Foto destinasi wajib diunggah sebelum pengajuan dikirim.");
        }
        const data = {
          name: name.trim(),
          category,
          description: description.trim(),
          image: operation === "create" ? uploadedImage || image : image,
          hours: hours.trim(),
          ticket: ticket.trim(),
          facilities: facilities
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean),
          accessibility: accessibility.trim(),
        };
        const submissionInput = { ...requestInfo, kind: "wisata" as const, data };
        if (editingSubmissionId)
          resubmitContentSubmission(user, editingSubmissionId, submissionInput);
        else submitContentSubmission(user, submissionInput);
      } else {
        if (operation !== "create")
          throw new Error("Perubahan UMKM melalui halaman ini belum didukung.");
        const data = {
          name: name.trim(),
          category,
          description: description.trim(),
          image,
          owner: owner.trim(),
          whatsapp: whatsapp.trim(),
          address: address.trim(),
          since: new Date().getFullYear(),
        };
        const submissionInput = { ...requestInfo, kind: "umkm" as const, data };
        if (editingSubmissionId)
          resubmitContentSubmission(user, editingSubmissionId, submissionInput);
        else submitContentSubmission(user, submissionInput);
      }
      toast.success(
        editingSubmissionId
          ? "Pengajuan ulang berhasil dikirim ke Provinsi."
          : operation === "create"
            ? "Destinasi dikirim ke Provinsi untuk disetujui."
            : "Permintaan perubahan dikirim ke Provinsi untuk disetujui.",
      );
      clearForm();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Pengajuan gagal dikirim.");
    }
  }

  const columns: Column<ContentSubmission>[] = [
    {
      key: "content",
      label: "Pengajuan",
      render: (submission) => (
        <div>
          <p className="font-semibold">{submission.data.name}</p>
          <p className="text-xs text-muted-foreground">
            {submission.kind === "wisata" ? "Wisata" : "UMKM"} · {submission.data.category}
          </p>
        </div>
      ),
    },
    {
      key: "operation",
      label: "Tindakan",
      render: (submission) => OPERATION_LABEL[submission.operation],
    },
    {
      key: "village",
      label: "Wilayah",
      render: (submission) => {
        const entry = state.villages.find((item) => item.id === submission.villageId);
        return <span>{entry ? `${entry.name} · ${entry.regency}` : "Desa tidak diketahui"}</span>;
      },
    },
    {
      key: "status",
      label: "Status",
      render: (submission) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${submission.status === "ditolak" ? "bg-destructive/10 text-destructive" : submission.status === "disetujui" ? "bg-success/10 text-success" : "bg-secondary text-secondary-foreground"}`}
        >
          {STATUS_LABEL[submission.status]}
        </span>
      ),
    },
    {
      key: "updated",
      label: "Terakhir diperbarui",
      render: (submission) => (
        <span className="text-xs text-muted-foreground">{tanggal(submission.updatedAt)}</span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={isVillageAdmin ? "Kelola destinasi & pengajuan" : "Persetujuan destinasi & UMKM"}
        description={
          isVillageAdmin
            ? "Ajukan destinasi baru atau perubahan ke Provinsi. Katalog publik hanya berubah setelah disetujui."
            : "Tinjau pengajuan destinasi desa. Persetujuan akan langsung menerapkan perubahan ke katalog publik."
        }
      />
      {isVillageAdmin && (
        <Panel>
          <div className="mb-5 flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
              <FilePlus2 className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold">
                {editingSubmissionId
                  ? "Perbaiki pengajuan"
                  : operation === "update"
                    ? "Ajukan perubahan destinasi"
                    : operation === "delete"
                      ? "Ajukan penghapusan destinasi"
                      : "Ajukan destinasi baru"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {village
                  ? `Pengajuan untuk ${village.name}, ${village.regency} · perlu persetujuan Provinsi`
                  : "Akun ini belum terhubung ke desa."}
              </p>
            </div>
            {!formOpen && (
              <Button onClick={startCreate}>
                <FilePlus2 className="size-4" />
                Ajukan destinasi
              </Button>
            )}
          </div>
          {formOpen && (
            <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
              {operation !== "delete" && (
                <>
                  <FormSelect
                    label="Jenis konten"
                    value={kind}
                    disabled={operation !== "create"}
                    onChange={(event) => {
                      const next = event.target.value as "wisata" | "umkm";
                      setKind(next);
                      setCategory(next === "wisata" ? TOURISM_CATEGORIES[0] : UMKM_CATEGORIES[0]);
                    }}
                    options={[
                      { value: "wisata", label: "Destinasi wisata" },
                      { value: "umkm", label: "UMKM" },
                    ]}
                  />
                  <FormSelect
                    label="Kategori"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    options={kind === "wisata" ? TOURISM_CATEGORIES : UMKM_CATEGORIES}
                  />
                  <FormInput
                    label={kind === "wisata" ? "Nama destinasi" : "Nama UMKM"}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />
                  {kind === "wisata" && operation === "create" ? (
                    <div className="space-y-2 sm:col-span-2">
                      <span className="block text-sm font-medium">
                        Foto destinasi <span className="text-destructive">*</span>
                      </span>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        {uploadedImage && (
                          <div className="aspect-video w-full overflow-hidden rounded-xl border border-border bg-muted sm:w-48">
                            <Photo src={uploadedImage} alt="Pratinjau foto destinasi" />
                          </div>
                        )}
                        <div className="space-y-2">
                          <input
                            ref={imageInput}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(event) => {
                              const file = event.target.files?.[0];
                              event.target.value = "";
                              if (!file) return;
                              if (!file.type.startsWith("image/")) {
                                toast.error("Pilih berkas foto dengan format gambar.");
                                return;
                              }
                              setReadingImage(true);
                              readImageAsDataUrl(file)
                                .then(setUploadedImage)
                                .catch((error: unknown) => {
                                  toast.error(
                                    error instanceof Error
                                      ? error.message
                                      : "Foto tidak dapat dibaca.",
                                  );
                                })
                                .finally(() => setReadingImage(false));
                            }}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => imageInput.current?.click()}
                            disabled={readingImage}
                          >
                            <ImagePlus className="size-4" />
                            {readingImage
                              ? "Memproses foto..."
                              : uploadedImage
                                ? "Ganti foto"
                                : "Unggah foto"}
                          </Button>
                          <p className="text-xs text-muted-foreground">
                            Wajib diunggah. Foto akan diperkecil otomatis untuk penyimpanan.
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <FormSelect
                      label="Gambar sampul"
                      value={image}
                      onChange={(event) => setImage(event.target.value)}
                      options={[
                        ...(image.startsWith("data:image/")
                          ? [{ value: image, label: "Foto yang sudah diunggah" }]
                          : []),
                        ...Object.entries(imageLabels).map(([value, label]) => ({
                          value,
                          label,
                        })),
                      ]}
                    />
                  )}
                  <FormTextarea
                    label="Deskripsi"
                    wrapClassName="sm:col-span-2"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    required
                  />
                  {kind === "wisata" ? (
                    <>
                      <FormInput
                        label="Jam operasional"
                        value={hours}
                        onChange={(event) => setHours(event.target.value)}
                        required
                        placeholder="Setiap hari, 08.00–17.00 WIB"
                      />
                      <FormInput
                        label="Informasi tiket"
                        value={ticket}
                        onChange={(event) => setTicket(event.target.value)}
                        required
                        placeholder="Rp15.000 / orang"
                      />
                      <FormInput
                        label="Fasilitas"
                        wrapClassName="sm:col-span-2"
                        value={facilities}
                        onChange={(event) => setFacilities(event.target.value)}
                        placeholder="Toilet, parkir, warung (pisahkan dengan koma)"
                      />
                      <FormTextarea
                        label="Informasi aksesibilitas"
                        wrapClassName="sm:col-span-2"
                        value={accessibility}
                        onChange={(event) => setAccessibility(event.target.value)}
                        required
                      />
                    </>
                  ) : (
                    <>
                      <FormInput
                        label="Nama pemilik usaha"
                        value={owner}
                        onChange={(event) => setOwner(event.target.value)}
                        required
                      />
                      <FormInput
                        label="Nomor WhatsApp usaha"
                        type="tel"
                        value={whatsapp}
                        onChange={(event) => setWhatsapp(event.target.value)}
                        required
                      />
                      <FormInput
                        label="Alamat usaha"
                        wrapClassName="sm:col-span-2"
                        value={address}
                        onChange={(event) => setAddress(event.target.value)}
                        required
                      />
                    </>
                  )}
                </>
              )}
              {operation === "delete" && (
                <p className="rounded-xl bg-destructive/10 p-4 text-sm text-muted-foreground sm:col-span-2">
                  Destinasi akan tetap tampil sampai Admin Provinsi menyetujui penghapusan.
                </p>
              )}
              <FormTextarea
                label="Catatan pengajuan"
                wrapClassName="sm:col-span-2"
                value={requestNote}
                onChange={(event) => setRequestNote(event.target.value)}
                required={operation !== "create"}
                placeholder={
                  operation === "create"
                    ? "Informasi tambahan (opsional)"
                    : "Jelaskan alasan perubahan"
                }
              />
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <Button
                  type="submit"
                  disabled={
                    !village || readingImage || (operation !== "create" && !requestNote.trim())
                  }
                >
                  <Send className="size-4" />
                  {editingSubmissionId ? "Kirim ulang ke Provinsi" : "Kirim ke Provinsi"}
                </Button>
                <Button type="button" variant="outline" onClick={clearForm}>
                  Batal
                </Button>
              </div>
            </form>
          )}
        </Panel>
      )}

      {isVillageAdmin && (
        <Panel className="mt-6">
          <div className="mb-4">
            <h2 className="font-semibold">Destinasi yang sudah tayang</h2>
            <p className="text-xs text-muted-foreground">
              Perubahan dan penghapusan menunggu persetujuan Provinsi sebelum diterapkan.
            </p>
          </div>
          <DataTable
            rows={villageTourism}
            columns={[
              {
                key: "name",
                label: "Destinasi",
                render: (item) => (
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.category}</p>
                  </div>
                ),
              },
              { key: "ticket", label: "Harga tiket", render: (item) => item.ticket },
            ]}
            searchText={(item) => `${item.name} ${item.category} ${item.ticket}`}
            searchPlaceholder="Cari destinasi desa..."
            emptyTitle="Belum ada destinasi yang tayang"
            emptyDescription="Ajukan destinasi baru; katalog akan diperbarui setelah disetujui Provinsi."
            actions={(item) =>
              pendingTourismChanges.has(item.id) ? (
                <span className="px-2 text-xs font-medium text-muted-foreground">
                  Menunggu Provinsi
                </span>
              ) : (
                <>
                  <Button size="sm" variant="outline" onClick={() => startListingEdit(item)}>
                    <Pencil className="size-4" />
                    Ubah
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      setDeleteTarget(item);
                      setDeleteNote("");
                    }}
                  >
                    <Trash2 className="size-4" />
                    Hapus
                  </Button>
                </>
              )
            }
          />
        </Panel>
      )}

      <Panel className={isVillageAdmin ? "mt-6" : ""}>
        <div className="mb-4 flex items-center gap-2">
          {reviewRole ? (
            <ClipboardCheck className="size-5 text-primary" />
          ) : (
            <FilePlus2 className="size-5 text-primary" />
          )}
          <h2 className="font-semibold">
            {isVillageAdmin
              ? "Riwayat pengajuan desa"
              : `${submissions.length} pengajuan menunggu persetujuan Anda`}
          </h2>
        </div>
        <DataTable
          rows={submissions}
          columns={columns}
          searchText={(submission) =>
            `${submission.data.name} ${submission.kind} ${STATUS_LABEL[submission.status]}`
          }
          searchPlaceholder="Cari pengajuan..."
          emptyTitle="Belum ada pengajuan"
          emptyDescription={
            isVillageAdmin
              ? "Pengajuan wisata atau UMKM desa akan muncul di sini."
              : "Belum ada pengajuan yang menunggu tindakan Anda."
          }
          actions={(submission) => (
            <>
              <Button size="sm" variant="outline" onClick={() => setSelected(submission)}>
                <Eye className="size-4" />
                Detail
              </Button>
              {isVillageAdmin && submission.status === "ditolak" && (
                <Button
                  size="sm"
                  onClick={() => startCorrection(submission)}
                  disabled={submission.operation === "delete"}
                >
                  <RotateCcw className="size-4" />
                  Perbaiki
                </Button>
              )}
            </>
          )}
        />
      </Panel>
      <ContentReviewDialog
        submission={selected}
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        canReview={reviewRole && !!selected && selected.status === "menunggu-provinsi"}
      />
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteNote("");
          }
        }}
      >
        <DialogContent className="w-[calc(100%-1.5rem)] rounded-3xl sm:max-w-lg">
          <DialogTitle>Ajukan penghapusan destinasi?</DialogTitle>
          <DialogDescription>
            {deleteTarget?.name} tetap terlihat sampai permintaan disetujui Admin Provinsi.
          </DialogDescription>
          <FormTextarea
            label="Alasan penghapusan"
            value={deleteNote}
            onChange={(event) => setDeleteNote(event.target.value)}
            required
            placeholder="Jelaskan mengapa destinasi perlu dihapus"
          />
          <Button variant="destructive" disabled={!deleteNote.trim()} onClick={submitDeleteRequest}>
            Kirim permintaan penghapusan
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
