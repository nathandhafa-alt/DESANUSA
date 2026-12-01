import { useNavigate } from "@tanstack/react-router";
import { Handshake, MapPin, Mountain, Store } from "lucide-react";
import { useMemo, useState } from "react";
import { Modal } from "@/components/common/Modal";
import { SearchBar } from "@/components/common/SearchBar";
import { useDb } from "@/services/store";

/** Platform-wide search across villages, destinations, UMKM and opportunities. */
export function GlobalSearch({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const s = useDb();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    const has = (...xs: string[]) => !t || xs.some((x) => x.toLowerCase().includes(t));
    const vName = (id: string) => s.villages.find((v) => v.id === id)?.name ?? "";
    return [
      ...s.villages.filter((v) => has(v.name, v.regency, v.district)).map((v) => ({ id: v.id, icon: MapPin, title: v.name, sub: `Desa · Kab. ${v.regency}`, go: () => navigate({ to: "/desa/$slug", params: { slug: v.slug } }) })),
      ...s.tourism.filter((x) => has(x.name, x.category)).map((x) => ({ id: x.id, icon: Mountain, title: x.name, sub: `Wisata · ${vName(x.villageId)}`, go: () => navigate({ to: "/wisata/$id", params: { id: x.id } }) })),
      ...s.umkm.filter((x) => has(x.name, x.category)).map((x) => ({ id: x.id, icon: Store, title: x.name, sub: `UMKM · ${vName(x.villageId)}`, go: () => navigate({ to: "/umkm/$id", params: { id: x.id } }) })),
      ...s.opportunities.filter((x) => has(x.title, x.category)).map((x) => ({ id: x.id, icon: Handshake, title: x.title, sub: `Peluang · ${vName(x.villageId)}`, go: () => navigate({ to: "/investasi/$id", params: { id: x.id } }) })),
    ].slice(0, t ? 12 : 6);
  }, [q, s, navigate]);

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Cari di DESANUSA" description="Temukan desa, destinasi wisata, UMKM, atau peluang kemitraan." size="lg">
      <SearchBar value={q} onChange={setQ} placeholder="Ketik nama desa, wisata, atau UMKM…" />
      <ul className="mt-2 max-h-[50vh] divide-y divide-border overflow-y-auto">
        {results.length === 0 && <li className="py-8 text-center text-sm text-muted-foreground">Tidak ada hasil untuk "{q}".</li>}
        {results.map((r) => (
          <li key={r.id}>
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition hover:bg-muted"
              onClick={() => {
                onOpenChange(false);
                setQ("");
                void r.go();
              }}
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"><r.icon className="size-4" /></span>
              <span className="min-w-0">
                <span className="block truncate font-medium text-foreground">{r.title}</span>
                <span className="block truncate text-xs text-muted-foreground">{r.sub}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
