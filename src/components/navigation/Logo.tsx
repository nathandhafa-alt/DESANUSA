import { cn } from "@/lib/utils";
import { HoverSwapText } from "@/components/common/HoverSwapText";

/** DESANUSA wordmark with a leaf-and-horizon mark. */
export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <img src="/logoDesaNusa.png" alt="Desanusa Logo" className="h-10 w-10" />
      {!compact && (
        <span className="flex flex-col gap-0.5">
          <span className="text-lg font-bold leading-none tracking-[0.18em]">DESANUSA</span>
          <HoverSwapText
            defaultText="ꦢꦺꦱ ꦕꦼꦂꦢꦱ꧀"
            hoverText="Desa Cerdas — Smart Village"
            className="text-[9px] leading-tight text-current/75"
          />
        </span>
      )}
    </span>
  );
}
