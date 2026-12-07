export function rupiah(n: number): string {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

const BULAN = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];

/** "2026-11-03" or ISO datetime -> "3 November 2026" (timezone independent). */
export function tanggal(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  return `${Number(m[3])} ${BULAN[Number(m[2]) - 1] ?? ""} ${m[1]}`;
}

/** ISO datetime -> "3 Nov, 14.05" */
export function waktu(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
  if (!m) return tanggal(iso);
  return `${Number(m[3])} ${(BULAN[Number(m[2]) - 1] ?? "").slice(0, 3)}, ${m[4]}.${m[5]}`;
}

export function angka(n: number): string {
  return n.toLocaleString("id-ID");
}

export function formatRegencyName(name: string): string {
  const value = name.trim();
  if (!value) return "";
  return /^(kabupaten|kota)\s/i.test(value) ? value : `Kabupaten ${value}`;
}

export function nowIso(): string {
  const d = new Date();
  const p = (x: number) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export function today(): string {
  return nowIso().slice(0, 10);
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
