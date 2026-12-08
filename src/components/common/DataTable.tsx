import { useMemo, useState, type ReactNode } from "react";
import { Pagination, usePagination } from "./Pagination";
import { SearchBar } from "./SearchBar";
import { EmptyState } from "./States";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  className?: string;
}

/** Searchable, paginated table. `searchText` returns the text a row is matched against. */
export function DataTable<T extends { id: string }>({
  rows,
  columns,
  searchText,
  searchPlaceholder = "Cari data…",
  pageSize = 8,
  toolbar,
  actions,
  onRowClick,
  emptyTitle = "Belum ada data",
  emptyDescription,
  showRowNumbers = false,
}: {
  rows: T[];
  columns: Column<T>[];
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  pageSize?: number;
  toolbar?: ReactNode;
  actions?: (row: T) => ReactNode;
  onRowClick?: (row: T) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  showRowNumbers?: boolean;
}) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s || !searchText) return rows;
    return rows.filter((r) => searchText(r).toLowerCase().includes(s));
  }, [rows, q, searchText]);
  const { page, pages, setPage, pageItems, total } = usePagination(filtered, pageSize);

  return (
    <div className="space-y-4">
      {(searchText || toolbar) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {searchText ? <SearchBar value={q} onChange={setQ} placeholder={searchPlaceholder} className="sm:max-w-xs" /> : <span />}
          {toolbar && <div className="flex flex-wrap items-center gap-2">{toolbar}</div>}
        </div>
      )}
      {filtered.length === 0 ? (
        <EmptyState title={q ? "Tidak ada hasil" : emptyTitle} description={q ? `Tidak ada data yang cocok dengan "${q}".` : emptyDescription ?? ""} />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-[0.08em] text-muted-foreground">
                <tr>
                  {showRowNumbers && (
                    <th scope="col" className="w-16 px-4 py-3 text-center font-semibold">
                      No.
                    </th>
                  )}
                  {columns.map((c) => (
                    <th key={c.key} scope="col" className={cn("px-4 py-3 font-semibold", c.className)}>
                      {c.label}
                    </th>
                  ))}
                  {actions && (
                    <th scope="col" className="px-4 py-3 text-right font-semibold">
                      Aksi
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {pageItems.map((row, index) => (
                  <tr
                    key={row.id}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(
                      "transition-colors odd:bg-muted/15 hover:bg-primary/5",
                      onRowClick && "cursor-pointer",
                    )}
                  >
                    {showRowNumbers && (
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex size-7 items-center justify-center rounded-full bg-muted text-xs font-semibold tabular-nums text-muted-foreground">
                          {(page - 1) * pageSize + index + 1}
                        </span>
                      </td>
                    )}
                    {columns.map((c) => (
                      <td key={c.key} className={cn("px-4 py-3 align-middle text-foreground", c.className)}>
                        {c.render(row)}
                      </td>
                    ))}
                    {actions && (
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-1">{actions(row)}</div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Pagination page={page} pages={pages} onChange={setPage} total={total} pageSize={pageSize} />
    </div>
  );
}
