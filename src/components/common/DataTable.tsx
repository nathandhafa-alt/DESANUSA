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
  rows, columns, searchText, searchPlaceholder = "Cari data…", pageSize = 8, toolbar, actions, onRowClick, emptyTitle = "Belum ada data", emptyDescription,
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
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  {columns.map((c) => (
                    <th key={c.key} className={cn("px-4 py-3 font-semibold", c.className)}>{c.label}</th>
                  ))}
                  {actions && <th className="px-4 py-3 text-right font-semibold">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {pageItems.map((row) => (
                  <tr
                    key={row.id}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn("transition hover:bg-muted/40", onRowClick && "cursor-pointer")}
                  >
                    {columns.map((c) => (
                      <td key={c.key} className={cn("px-4 py-3 align-middle text-foreground", c.className)}>{c.render(row)}</td>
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
      <Pagination page={page} pages={pages} onChange={setPage} total={total} />
    </div>
  );
}
