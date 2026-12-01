import { FileText, Paperclip, X } from "lucide-react";
import { useRef } from "react";

/**
 * Attachment picker for the demo: stores file NAMES only (no upload happens in this phase).
 */
export function FileUpload({ label = "Lampiran", files, onChange, help }: { label?: string; files: string[]; onChange: (f: string[]) => void; help?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-foreground">{label}</span>
      <button
        type="button"
        onClick={() => ref.current?.click()}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-input bg-muted/40 px-4 py-5 text-sm text-muted-foreground transition hover:border-ring hover:text-foreground"
      >
        <Paperclip className="size-4" /> Pilih berkas (PDF, gambar, dokumen)
      </button>
      <input
        ref={ref}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          const names = Array.from(e.target.files ?? []).map((f) => f.name);
          if (names.length) onChange([...files, ...names]);
          e.target.value = "";
        }}
      />
      {help && <p className="mt-1 text-xs text-muted-foreground">{help}</p>}
      {files.length > 0 && (
        <ul className="mt-3 space-y-2">
          {files.map((f, i) => (
            <li key={`${f}-${i}`} className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm">
              <FileText className="size-4 shrink-0 text-primary" />
              <span className="min-w-0 flex-1 truncate">{f}</span>
              <button type="button" aria-label={`Hapus ${f}`} onClick={() => onChange(files.filter((_, j) => j !== i))} className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-destructive">
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Reads an image file and returns a small JPEG data URL so it fits in localStorage. */
export function readImageAsDataUrl(file: File, max = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = () => reject(new Error("Gambar tidak dapat dibaca"));
    img.src = url;
  });
}
