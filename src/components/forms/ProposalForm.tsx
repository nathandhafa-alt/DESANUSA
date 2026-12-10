import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { FileText, Paperclip, X } from "lucide-react";
import { toast } from "sonner";
import { FormInput, FormSelect, FormTextarea } from "./Fields";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useDb } from "@/services/store";
import { desanusaService } from "@/services/desanusaService";

interface Values {
  opportunityId: string;
  title: string;
  phone: string;
  summary: string;
  budget: string;
  duration: string;
}

/** Proposal submission. Pass `opportunityId` to lock the opportunity, or omit to let the partner choose. */
export function ProposalForm({
  opportunityId,
  onDone,
}: {
  opportunityId?: string;
  onDone: () => void;
}) {
  const { user } = useAuth();
  const s = useDb();
  const open = s.opportunities.filter((o) => o.status === "Terbuka");
  const fileInput = useRef<HTMLInputElement>(null);
  const [supportFile, setSupportFile] = useState<File | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    defaultValues: {
      opportunityId: opportunityId ?? "",
      title: "",
      phone: user?.phone ?? "",
      summary: "",
      budget: "",
      duration: "",
    },
  });

  if (!user || user.role !== "mitra")
    return (
      <p className="text-sm text-muted-foreground">
        Hanya akun Investor / Mitra yang dapat mengajukan proposal.
      </p>
    );

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (v) => {
        try {
          await desanusaService.submitInvestmentProposal(v.opportunityId, {
            proposal_title: v.title.trim(),
            contact_phone: v.phone.trim(),
            organization_name: user.org || user.name,
            description: v.summary.trim(),
            financing_plan: v.budget.trim(),
            execution_plan: v.duration.trim(),
            ...(supportFile ? { support_file: supportFile } : {}),
          });
          toast.success("Proposal terkirim", {
            description: "Admin desa akan menghubungi Anda melalui nomor HP yang dicantumkan.",
          });
          onDone();
        } catch (reason) {
          toast.error(reason instanceof Error ? reason.message : "Proposal gagal dikirim.");
        }
      })}
    >
      {!opportunityId && (
        <FormSelect
          label="Peluang yang dituju"
          required
          placeholder="Pilih peluang"
          options={open.map((o) => ({
            value: o.id,
            label: `${o.title} — ${s.villages.find((x) => x.id === o.villageId)?.name ?? ""}`,
          }))}
          error={errors.opportunityId?.message}
          {...register("opportunityId", { required: "Pilih peluang yang dituju." })}
        />
      )}
      <FormInput
        label="Judul proposal"
        required
        placeholder="Contoh: Kemitraan Rumah Produksi Teh"
        error={errors.title?.message}
        {...register("title", {
          required: "Judul wajib diisi.",
          minLength: { value: 8, message: "Judul minimal 8 karakter." },
        })}
      />
      <FormInput
        label="Nomor HP yang bisa dihubungi"
        type="tel"
        autoComplete="tel"
        required
        placeholder="Contoh: 081234567890"
        error={errors.phone?.message}
        {...register("phone", {
          required: "Nomor HP wajib diisi agar admin desa dapat menghubungi Anda.",
          maxLength: { value: 30, message: "Nomor HP maksimal 30 karakter." },
          pattern: {
            value: /^\+?(?=(?:\D*\d){8,15}\D*$)[0-9\s().-]{8,30}$/,
            message: "Masukkan nomor HP yang valid.",
          },
        })}
      />
      <FormTextarea
        label="Ringkasan rencana kerja sama"
        required
        rows={5}
        placeholder="Jelaskan tujuan, skema kerja sama, dan manfaat bagi desa."
        error={errors.summary?.message}
        {...register("summary", {
          required: "Ringkasan wajib diisi.",
          minLength: { value: 40, message: "Ringkasan minimal 40 karakter." },
        })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput
          label="Perkiraan nilai kerja sama"
          required
          placeholder="Contoh: Rp500 juta"
          error={errors.budget?.message}
          {...register("budget", { required: "Nilai wajib diisi." })}
        />
        <FormInput
          label="Jangka waktu"
          required
          placeholder="Contoh: 24 bulan"
          error={errors.duration?.message}
          {...register("duration", { required: "Jangka waktu wajib diisi." })}
        />
      </div>
      <div className="space-y-2">
        <span className="block text-sm font-medium text-foreground">Dokumen pendukung</span>
        <input
          ref={fileInput}
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            if (file && file.size > 5 * 1024 * 1024) {
              toast.error("Ukuran dokumen maksimal 5 MB.");
              setSupportFile(null);
            } else {
              setSupportFile(file);
            }
            event.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-input bg-muted/40 px-4 py-5 text-sm text-muted-foreground transition hover:border-ring hover:text-foreground"
        >
          <Paperclip className="size-4" /> Pilih dokumen (PDF atau Word)
        </button>
        {supportFile && (
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm">
            <FileText className="size-4 shrink-0 text-primary" />
            <span className="min-w-0 flex-1 truncate">{supportFile.name}</span>
            <button
              type="button"
              aria-label={`Hapus ${supportFile.name}`}
              onClick={() => setSupportFile(null)}
              className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-destructive"
            >
              <X className="size-4" />
            </button>
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          PDF atau Word, maksimal 5 MB. Dokumen tersimpan dan hanya dapat dibuka oleh pihak yang
          berwenang.
        </p>
      </div>
      <p className="rounded-xl bg-muted px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        DESANUSA memfasilitasi penemuan peluang dan alur kemitraan. Pengajuan ini bukan otorisasi
        investasi secara hukum; kesepakatan resmi dibuat langsung antara mitra dan pemerintah desa
        sesuai peraturan yang berlaku.
      </p>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        Kirim proposal
      </Button>
    </form>
  );
}
