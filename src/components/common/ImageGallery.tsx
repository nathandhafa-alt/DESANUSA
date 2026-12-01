import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Photo } from "./Photo";
import { cn } from "@/lib/utils";

/** Photo grid with a keyboard-navigable lightbox. */
export function ImageGallery({ images, titles, className }: { images: string[]; titles?: string[]; className?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const count = images.length;

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % count));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + count) % count));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, count]);

  if (!count) return null;
  return (
    <>
      <div className={cn("grid grid-cols-2 gap-3 md:grid-cols-4", className)}>
        {images.map((src, i) => (
          <button
            key={`${src}-${i}`}
            type="button"
            onClick={() => setOpen(i)}
            className={cn("group relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted", i === 0 && count > 2 && "col-span-2 row-span-2 aspect-auto min-h-56")}
            aria-label={`Buka foto ${i + 1}`}
          >
            <Photo src={src} alt={titles?.[i] ?? `Foto ${i + 1}`} className="img-zoom" />
          </button>
        ))}
      </div>
      {open !== null && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-scrim/95 p-4" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <button type="button" className="glass absolute right-4 top-4 rounded-full p-2.5 text-on-image" aria-label="Tutup" onClick={() => setOpen(null)}>
            <X className="size-5" />
          </button>
          {count > 1 && (
            <>
              <button type="button" className="glass absolute left-4 top-1/2 -translate-y-1/2 rounded-full p-3 text-on-image" aria-label="Foto sebelumnya" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + count) % count); }}>
                <ChevronLeft className="size-5" />
              </button>
              <button type="button" className="glass absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-3 text-on-image" aria-label="Foto berikutnya" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % count); }}>
                <ChevronRight className="size-5" />
              </button>
            </>
          )}
          <figure className="max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Photo src={images[open]} alt={titles?.[open] ?? "Foto"} eager className="max-h-[80vh] w-auto rounded-xl object-contain" />
            <figcaption className="mt-3 text-center text-sm text-on-image/80">
              {titles?.[open] ? `${titles[open]} · ` : ""}{open + 1} / {count}
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
