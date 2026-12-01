import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Fragment } from "react";

export interface Crumb {
  label: string;
  /** Internal path; omitted for the current page. */
  href?: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
      {items.map((c, i) => (
        <Fragment key={`${c.label}-${i}`}>
          {i > 0 && <ChevronRight className="size-3.5 shrink-0" />}
          {c.href ? (
            <Link to={c.href as "/"} className="transition hover:text-foreground">{c.label}</Link>
          ) : (
            <span className="font-medium text-foreground" aria-current="page">{c.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
