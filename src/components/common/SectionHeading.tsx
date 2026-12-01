import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow, title, description, action, className, number,
}: { eyebrow?: string; title: string; description?: string; action?: ReactNode; className?: string; number?: string }) {
  return (
    <div className={cn("mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        {(eyebrow || number) && (
          <p className="eyebrow mb-4 flex items-center gap-3 text-gold">
            {number && <span className="text-muted-foreground">{number}</span>}
            {number && <span className="h-px w-8 bg-border" />}
            {eyebrow}
          </p>
        )}
        <h2 className="display text-4xl text-foreground md:text-5xl lg:text-6xl">{title}</h2>
        {description && <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
