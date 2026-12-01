import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface FilterDef {
  key: string;
  label: string;
  options: string[];
}

/** Row of dropdown filters. An empty string means "all". */
export function FilterPanel({
  filters, values, onChange, onReset, className,
}: { filters: FilterDef[]; values: Record<string, string>; onChange: (key: string, value: string) => void; onReset?: () => void; className?: string }) {
  const active = Object.values(values).some(Boolean);
  return (
    <div className={cn("flex flex-wrap items-center gap-2.5", className)}>
      {filters.map((f) => (
        <select
          key={f.key}
          aria-label={f.label}
          value={values[f.key] ?? ""}
          onChange={(e) => onChange(f.key, e.target.value)}
          className={cn(
            "h-11 min-w-0 max-w-full cursor-pointer rounded-full border border-input bg-card px-4 pr-8 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30",
            values[f.key] && "border-primary bg-secondary font-medium",
          )}
        >
          <option value="">{f.label}</option>
          {f.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      ))}
      {onReset && active && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw /> Atur ulang
        </Button>
      )}
    </div>
  );
}

/** Horizontally scrollable category chips. */
export function CategoryChips({ options, value, onChange, allLabel = "Semua" }: { options: string[]; value: string; onChange: (v: string) => void; allLabel?: string }) {
  return (
    <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
      {["", ...options].map((o) => (
        <button
          key={o || "all"}
          type="button"
          onClick={() => onChange(o)}
          className={cn(
            "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition",
            value === o ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground",
          )}
        >
          {o || allLabel}
        </button>
      ))}
    </div>
  );
}
