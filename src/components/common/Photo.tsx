import { ImageOff } from "lucide-react";
import { useState } from "react";
import { imgUrl } from "@/data/mock/images";
import { cn } from "@/lib/utils";

/** Loads a stored image and shows a neutral placeholder instead of an unrelated mock photo. */
export function Photo({
  src,
  alt,
  className,
  eager,
}: {
  src: string | undefined;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  const resolvedSrc = imgUrl(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const unavailable = !resolvedSrc || failedSrc === resolvedSrc;

  return unavailable ? (
    <div
      role="img"
      aria-label={`${alt}: foto tidak tersedia`}
      className={cn(
        "flex h-full w-full items-center justify-center gap-2 bg-muted text-sm text-muted-foreground",
        className,
      )}
    >
      <ImageOff className="size-5 shrink-0" aria-hidden="true" />
      <span>Foto tidak tersedia</span>
    </div>
  ) : (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => {
        setFailedSrc(resolvedSrc);
      }}
      className={cn("block h-full w-full max-w-full object-cover", className)}
    />
  );
}
