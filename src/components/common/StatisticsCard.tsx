import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

export function StatisticsCard({
  label, value, hint, icon: Icon, className, tone = "primary",
}: { label: string; value: string | number; hint?: string; icon?: ComponentType<{ className?: string }>; className?: string; tone?: "primary" | "gold" | "sage" }) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5 shadow-soft", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {Icon && (
          <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", tone === "primary" && "bg-secondary text-primary", tone === "gold" && "bg-gold/20 text-foreground", tone === "sage" && "bg-sage/20 text-primary")}>
            <Icon className="size-5" />
          </span>
        )}
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
