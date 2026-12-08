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

export function Pagination({
  page,
  pages,
  onChange,
  total,
  pageSize,
}: {
  page: number;
  pages: number;
  onChange: (p: number) => void;
  total?: number;
  pageSize?: number;
}) {
  const firstItem = total && pageSize ? (page - 1) * pageSize + 1 : undefined;
  const lastItem =
    total !== undefined && pageSize !== undefined
      ? Math.min(page * pageSize, total)
      : undefined;
  const summary =
    firstItem !== undefined && lastItem !== undefined && total !== undefined
      ? `Menampilkan ${firstItem.toLocaleString("id-ID")}–${lastItem.toLocaleString("id-ID")} dari ${total.toLocaleString("id-ID")} data`
      : total !== undefined
        ? `${total.toLocaleString("id-ID")} data`
        : `Halaman ${page} dari ${pages}`;

  if (pages <= 1) {
    return <p className="text-sm text-muted-foreground">{summary}</p>;
  }

  let start = Math.max(2, page - 1);
  let end = Math.min(pages - 1, page + 1);
  if (page <= 2) end = Math.min(pages - 1, 3);
  if (page >= pages - 1) start = Math.max(2, pages - 2);
  const pageItems: Array<number | "start-gap" | "end-gap"> =
    pages <= 7
      ? Array.from({ length: pages }, (_, index) => index + 1)
      : [
          1,
          ...(start > 2 ? (["start-gap"] as const) : []),
          ...Array.from({ length: end - start + 1 }, (_, index) => start + index),
          ...(end < pages - 1 ? (["end-gap"] as const) : []),
          pages,
        ];

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3" aria-label="Navigasi halaman">
      <p className="text-sm text-muted-foreground">{summary}</p>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Halaman sebelumnya">
          <ChevronLeft />
        </Button>
        {pageItems.map((item) =>
          typeof item === "number" ? (
            <Button
              key={item}
              variant={item === page ? "default" : "ghost"}
              size="icon"
              onClick={() => onChange(item)}
              aria-label={`Ke halaman ${item}`}
              aria-current={item === page ? "page" : undefined}
              className="tabular-nums"
            >
              {item}
            </Button>
          ) : (
            <span key={item} aria-hidden="true" className="px-1 text-muted-foreground">
              …
            </span>
          ),
        )}
        <Button variant="outline" size="icon" disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Halaman berikutnya">
          <ChevronRight />
        </Button>
      </div>
    </nav>
  );
}
