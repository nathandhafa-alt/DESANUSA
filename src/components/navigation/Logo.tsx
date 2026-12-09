import { cn } from "@/lib/utils";

/** DESANUSA wordmark with a leaf-and-horizon mark. */
export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <img src="/logoDesaNusa.png" alt="Desanusa Logo" className="h-8 w-8" />
      {!compact && <span className="text-lg font-bold tracking-[0.18em]">DESANUSA</span>}
    </span>
  );
}
