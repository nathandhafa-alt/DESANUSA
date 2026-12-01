import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";

/** Client-side pagination over an already filtered list. */
export function usePagination<T>(items: T[], pageSize: number) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);
  const current = Math.min(page, pages);
  const pageItems = useMemo(() => items.slice((current - 1) * pageSize, current * pageSize), [items, current, pageSize]);
  return { page: current, pages, setPage, pageItems, total: items.length };
}

export function Pagination({ page, pages, onChange, total }: { page: number; pages: number; onChange: (p: number) => void; total?: number }) {
  if (pages <= 1) return total !== undefined ? <p className="text-sm text-muted-foreground">{total} data</p> : null;
  return (
    <nav className="flex flex-wrap items-center justify-between gap-3" aria-label="Navigasi halaman">
      <p className="text-sm text-muted-foreground">
        Halaman {page} dari {pages}
        {total !== undefined && ` · ${total} data`}
      </p>
      <div className="flex items-center gap-1.5">
        <Button variant="outline" size="icon" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Halaman sebelumnya">
          <ChevronLeft />
        </Button>
        {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
          <Button key={p} variant={p === page ? "default" : "ghost"} size="icon" onClick={() => onChange(p)} aria-current={p === page ? "page" : undefined}>
            {p}
          </Button>
        ))}
        <Button variant="outline" size="icon" disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Halaman berikutnya">
          <ChevronRight />
        </Button>
      </div>
    </nav>
  );
}
