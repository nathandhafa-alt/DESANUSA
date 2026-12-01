import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FileUpload } from "./FileUpload";
import { FormInput, FormSelect, FormTextarea } from "./Fields";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useDb } from "@/services/store";
import { submitProposal } from "@/services/workflows";
import type { Proposal } from "@/types";

interface Values {
  opportunityId: string;
  title: string;
  summary: string;
  budget: string;
  duration: string;
}

/** Proposal submission. Pass `opportunityId` to lock the opportunity, or omit to let the partner choose. */
export function ProposalForm({ opportunityId, onDone }: { opportunityId?: string; onDone: (p: Proposal) => void }) {
  const { user } = useAuth();
  const s = useDb();
  const open = s.opportunities.filter((o) => o.status === "Terbuka");
  const [files, setFiles] = useState<string[]>([]);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({
    defaultValues: { opportunityId: opportunityId ?? "", title: "", summary: "", budget: "", duration: "" },
  });

  if (!user || user.role !== "mitra") return <p className="text-sm text-muted-foreground">Hanya akun Investor / Mitra yang dapat mengajukan proposal.</p>;

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((v) => {
        const p = submitProposal(user, { ...v, attachments: files });
        toast.success("Proposal terkirim", { description: "Pemerintah desa akan meninjau dan menghubungi Anda melalui ruang komunikasi privat." });
        onDone(p);
      })}
    >
      {!opportunityId && (
        <FormSelect
          label="Peluang yang dituju" required placeholder="Pilih peluang"
          options={open.map((o) => ({ value: o.id, label: `${o.title} — ${s.villages.find((x) => x.id === o.villageId)?.name ?? ""}` }))}
          error={errors.opportunityId?.message}
          {...register("opportunityId", { required: "Pilih peluang yang dituju." })}
        />
      )}
      <FormInput label="Judul proposal" required placeholder="Contoh: Kemitraan Rumah Produksi Teh" error={errors.title?.message} {...register("title", { required: "Judul wajib diisi.", minLength: { value: 8, message: "Judul minimal 8 karakter." } })} />
      <FormTextarea label="Ringkasan rencana kerja sama" required rows={5} placeholder="Jelaskan tujuan, skema kerja sama, dan manfaat bagi desa." error={errors.summary?.message} {...register("summary", { required: "Ringkasan wajib diisi.", minLength: { value: 40, message: "Ringkasan minimal 40 karakter." } })} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput label="Perkiraan nilai kerja sama" required placeholder="Contoh: Rp500 juta" error={errors.budget?.message} {...register("budget", { required: "Nilai wajib diisi." })} />
        <FormInput label="Jangka waktu" required placeholder="Contoh: 24 bulan" error={errors.duration?.message} {...register("duration", { required: "Jangka waktu wajib diisi." })} />
      </div>
      <FileUpload label="Dokumen pendukung" files={files} onChange={setFiles} help="Pada versi demo hanya nama berkas yang disimpan." />
      <p className="rounded-xl bg-muted px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        DESANUSA memfasilitasi penemuan peluang dan alur kemitraan. Pengajuan ini bukan otorisasi investasi secara hukum; kesepakatan resmi dibuat langsung antara mitra dan pemerintah desa sesuai peraturan yang berlaku.
      </p>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>Kirim proposal</Button>
    </form>
  );
}
