import { Check } from "lucide-react";
import type { HistoryEntry } from "@/types";
import { waktu } from "@/utils/format";

/** Vertical status history (newest last). */
export function Timeline({ entries }: { entries: HistoryEntry[] }) {
  return (
    <ol className="relative space-y-6 border-l border-border pl-6">
      {entries.map((h, i) => (
        <li key={`${h.status}-${i}`} className="relative">
          <span className="absolute -left-[33px] flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-background">
            <Check className="size-3" />
          </span>
          <p className="font-semibold text-foreground">{h.status}</p>
          <p className="text-xs text-muted-foreground">{waktu(h.date)}</p>
          {h.note && <p className="mt-1 text-sm text-muted-foreground">{h.note}</p>}
        </li>
      ))}
    </ol>
  );
}
