import { useState } from "react";
import { imgUrl } from "@/data/mock/images";
import { images } from "@/data/mock/images";
import { cn } from "@/lib/utils";

/** Image that resolves a library key (or uploaded data URL) and lazy-loads. */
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
  const fallbackSrc = images["hero-jateng"] ?? "";
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageSrc = failedSrc === resolvedSrc ? fallbackSrc : resolvedSrc;

  return (
    <img
      src={imageSrc}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => {
        if (imageSrc !== fallbackSrc) setFailedSrc(resolvedSrc);
      }}
      className={cn("block h-full w-full max-w-full object-cover", className)}
    />
  );
}
