import { imgUrl } from "@/data/mock/images";
import { cn } from "@/lib/utils";

/** Image that resolves a library key (or uploaded data URL) and lazy-loads. */
export function Photo({ src, alt, className, eager }: { src: string | undefined; alt: string; className?: string; eager?: boolean }) {
  return (
    <img
      src={imgUrl(src)}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
