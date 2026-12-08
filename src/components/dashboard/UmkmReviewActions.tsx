import { useState } from "react";
import { toast } from "sonner";
import { Modal } from "@/components/common/Modal";
import { FormTextarea } from "@/components/forms/Fields";
import { Button } from "@/components/ui/button";
import { ApiException, apiFetch } from "@/lib/api";
import { notifyVillageDataChanged } from "@/services/villageData";

export function UmkmReviewActions({ id, refresh }: { id: string; refresh: () => void }) {
  const [rejectOpen, setRejectOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const review = async (verificationStatus: "verified" | "rejected") => {
    if (verificationStatus === "rejected" && !notes.trim()) {
      toast.error("Tuliskan alasan penolakan terlebih dahulu.");
      return;
    }

    setSaving(true);
    try {
      const response = await apiFetch<unknown>(`/umkms/${id}/verify`, {
        method: "POST",
        body: JSON.stringify({
          verification_status: verificationStatus,
          notes: notes.trim() || null,
        }),
      });
      if (
        response &&
        typeof response === "object" &&
        "success" in response &&
        (response as { success?: unknown }).success === false
      ) {
        throw new ApiException("Server tidak berhasil memperbarui status UMKM.", 502);
      }

      notifyVillageDataChanged();
      toast.success(
        verificationStatus === "verified"
          ? "UMKM disetujui dan diterbitkan."
          : "Pengajuan UMKM ditolak.",
      );
      setRejectOpen(false);
      setNotes("");
      refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Status UMKM gagal diperbarui.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-1">
        <Button size="sm" onClick={() => void review("verified")} disabled={saving}>
          Setujui
        </Button>
        <Button size="sm" variant="outline" onClick={() => setRejectOpen(true)} disabled={saving}>
          Tolak
        </Button>
      </div>
      <Modal
        open={rejectOpen}
        onOpenChange={setRejectOpen}
        title="Tolak pengajuan UMKM"
        description="Sampaikan alasan agar pemilik mengetahui bagian yang perlu diperbaiki."
      >
        <div className="space-y-4">
          <FormTextarea
            label="Alasan penolakan"
            required
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
          <div className="flex gap-2">
            <Button
              variant="destructive"
              onClick={() => void review("rejected")}
              disabled={saving || !notes.trim()}
            >
              {saving ? "Menyimpan…" : "Konfirmasi penolakan"}
            </Button>
            <Button variant="ghost" onClick={() => setRejectOpen(false)} disabled={saving}>
              Batal
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
