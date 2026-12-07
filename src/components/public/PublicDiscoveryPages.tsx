import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, FileText, MapPin, Search, ShieldCheck } from "lucide-react";
import { InvestmentCard, NewsCard, PotentialCard, TourismCard, UmkmCard, VillageCard } from "@/components/cards";
import { EmptyState } from "@/components/common/States";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ProposalForm } from "@/components/forms/ProposalForm";
import { MapComponent } from "@/components/maps/MapComponent";
import { Photo } from "@/components/common/Photo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { MainLayout } from "@/layouts/MainLayout";
import { useDb } from "@/services/store";
import { formatRegencyName } from "@/utils/format";

function PageShell({ title, eyebrow, children }: { title: string; eyebrow?: string; children: ReactNode }) {
  return (
    <MainLayout>
      <section className="container-page py-12 md:py-16">
        {eyebrow && <p className="eyebrow mb-4 text-sage">{eyebrow}</p>}
        <h1 className="display max-w-4xl text-5xl text-foreground md:text-7xl">{title}</h1>
        <div className="mt-10">{children}</div>
      </section>
    </MainLayout>
  );
}

export function VillageDirectory() {
  const s = useDb();
  const [q, setQ] = useState("");
  const [regency, setRegency] = useState("");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const regencies = [...new Set(s.villages.map((v) => v.regency))];
  const rows = s.villages.filter((v) =>
    (!regency || v.regency === regency) &&
    (!q.trim() || `${v.name} ${v.regency} ${v.district} ${v.categories.join(" ")}`.toLowerCase().includes(q.toLowerCase()))
  );
  return (
    <PageShell title="Jelajahi Desa Jawa Tengah" eyebrow="Direktori desa">
      <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 md:flex-row">
        <label className="relative flex-1">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari desa, kabupaten, atau potensi…" className="h-11 w-full rounded-xl border border-input bg-background pl-11 pr-4 text-sm outline-none" />
        </label>
        <select value={regency} onChange={(e) => setRegency(e.target.value)} className="h-11 rounded-xl border border-input bg-background px-4 text-sm">
          <option value="">Semua kabupaten</option>
          {regencies.map((r) => <option key={r}>{r}</option>)}
        </select>
        <Button variant="outline" onClick={() => setLayout(layout === "grid" ? "list" : "grid")}>{layout === "grid" ? "Tampilan daftar" : "Tampilan grid"}</Button>
      </div>
      {rows.length ? <div className={layout === "grid" ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3" : "grid gap-5"}>{rows.map((v) => <VillageCard key={v.id} village={v} layout={layout} />)}</div> : <EmptyState title="Desa tidak ditemukan" description="Coba kata kunci atau kabupaten lain." />}
    </PageShell>
  );
}

export function RegionalExplorer() {
  const s = useDb();
  const [regency, setRegency] = useState("");
  const regencies = [...new Set(s.villages.map((v) => v.regency))];
  const villages = s.villages.filter((v) => !regency || v.regency === regency);
  return (
    <PageShell title="Eksplorasi Wilayah" eyebrow="Jawa Tengah">
      <div className="mb-6 flex gap-3 overflow-x-auto">
        <Button variant={!regency ? "default" : "outline"} onClick={() => setRegency("")}>Seluruh provinsi</Button>
        {regencies.map((r) => <Button key={r} variant={regency === r ? "default" : "outline"} onClick={() => setRegency(r)}>{r}</Button>)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
        <MapComponent points={villages.map((v) => ({ id: v.id, name: v.name, lat: v.lat, lng: v.lng, slug: v.slug }))} className="min-h-[440px]" />
        <div className="grid content-start gap-3">
          {villages.map((v) => <Link key={v.id} to="/desa/$slug" params={{ slug: v.slug }} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition hover:-translate-y-0.5 hover:shadow-soft"><Photo src={v.image} alt={v.name} className="size-16 rounded-xl" /><div><p className="font-semibold">{v.name}</p><p className="text-xs text-muted-foreground">Kec. {v.district} · {formatRegencyName(v.regency)}</p></div></Link>)}
        </div>
      </div>
    </PageShell>
  );
}

function ListingShell({ title, eyebrow, searchPlaceholder, rows, type }: { title: string; eyebrow: string; searchPlaceholder: string; rows: any[]; type: "tourism" | "umkm" | "potential" | "investment" | "news" }) {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const categories = [...new Set(rows.map((r) => r.category))];
  const filtered = rows.filter((r) => (!category || r.category === category) && (!q.trim() || JSON.stringify(r).toLowerCase().includes(q.toLowerCase())));
  return (
    <PageShell title={title} eyebrow={eyebrow}>
      <div className="mb-8 flex flex-col gap-3 md:flex-row">
        <label className="relative flex-1"><Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} className="h-11 w-full rounded-xl border border-input bg-card pl-11 pr-4 text-sm outline-none" /></label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-11 rounded-xl border border-input bg-card px-4 text-sm"><option value="">Semua kategori</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      {filtered.length ? <div className={type === "investment" ? "grid gap-5" : "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"}>{filtered.map((r) => type === "tourism" ? <TourismCard key={r.id} item={r} /> : type === "umkm" ? <UmkmCard key={r.id} item={r} /> : type === "potential" ? <PotentialCard key={r.id} item={r} showVillage /> : type === "investment" ? <InvestmentCard key={r.id} item={r} /> : <NewsCard key={r.id} item={r} />)}</div> : <EmptyState title="Belum ada hasil" description="Coba ubah pencarian atau kategori." />}
    </PageShell>
  );
}

export function TourismDiscovery() { const s = useDb(); return <ListingShell title="Temukan Wisata Desa" eyebrow="Destinasi" searchPlaceholder="Cari destinasi wisata…" rows={s.tourism} type="tourism" />; }
export function UmkmDiscovery() { const s = useDb(); return <ListingShell title="UMKM & Produk Lokal" eyebrow="Ekonomi desa" searchPlaceholder="Cari UMKM atau produk…" rows={s.umkm} type="umkm" />; }
export function PotentialDiscovery() { const s = useDb(); return <ListingShell title="Potensi Desa" eyebrow="Peluang pengembangan" searchPlaceholder="Cari potensi desa…" rows={s.potentials} type="potential" />; }
export function InvestmentDiscovery() { const s = useDb(); return <ListingShell title="Peluang Investasi & Kemitraan" eyebrow="Kolaborasi pembangunan" searchPlaceholder="Cari peluang kemitraan…" rows={s.opportunities} type="investment" />; }
export function NewsDiscovery() { const s = useDb(); return <ListingShell title="Berita & Cerita Desa" eyebrow="Informasi terkini" searchPlaceholder="Cari berita atau kegiatan…" rows={[...s.news].sort((a, b) => b.date.localeCompare(a.date))} type="news" />; }

export function TourismDetail({ id }: { id: string }) {
  const s = useDb(); const item = s.tourism.find((x) => x.id === id); const village = item && s.villages.find((v) => v.id === item.villageId);
  if (!item) return <PageShell title="Wisata tidak ditemukan" eyebrow="Destinasi"><EmptyState title="Data tidak tersedia" /></PageShell>;
  return <PageShell title={item.name} eyebrow={`${item.category} · ${village?.name}`}>
    <div className="grid gap-8 lg:grid-cols-[1.4fr_.6fr]"><Photo src={item.image} alt={item.name} className="aspect-[16/10] rounded-3xl" /><aside className="space-y-4 rounded-3xl border border-border bg-card p-6"><p><MapPin className="mr-2 inline size-4" />{village?.name}{village ? `, ${formatRegencyName(village.regency)}` : ""}</p><p>Jam: {item.hours}</p><p>Tiket: {item.ticket}</p>{village ? <Button asChild><Link to="/desa/$slug" params={{ slug: village.slug }}>Kunjungi portal desa</Link></Button> : <Button disabled>Portal desa belum tersedia</Button>}</aside></div>
  </PageShell>;
}

export function UmkmDetail({ id }: { id: string }) {
  const s = useDb(); const item = s.umkm.find((x) => x.id === id); const village = item && s.villages.find((v) => v.id === item.villageId); const products = item ? s.products.filter((p) => p.umkmId === item.id) : [];
  if (!item) return <PageShell title="UMKM tidak ditemukan" eyebrow="Usaha lokal"><EmptyState title="Data tidak tersedia" /></PageShell>;
  return <PageShell title={item.name} eyebrow={`${item.category} · ${village?.name}`}><div className="grid gap-8 lg:grid-cols-2"><Photo src={item.image} alt={item.name} className="aspect-[4/3] rounded-3xl" /><div className="rounded-3xl border border-border bg-card p-6"><p className="leading-relaxed text-muted-foreground">{item.description}</p><div className="mt-5 space-y-2 text-sm"><p><Building2 className="mr-2 inline size-4" />Pemilik: {item.owner}</p><p><MapPin className="mr-2 inline size-4" />{item.address}</p><p>Kontak: {item.phone}</p></div></div></div>{products.length > 0 && <SectionHeading eyebrow="Katalog" title="Produk yang tersedia" />}<div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">{products.map((p) => <div key={p.id} className="rounded-2xl border border-border bg-card p-3"><Photo src={p.image} alt={p.name} className="aspect-square rounded-xl" /><p className="mt-3 font-semibold">{p.name}</p><p className="text-sm text-primary">Rp{p.price.toLocaleString("id-ID")}</p></div>)}</div></PageShell>;
}

export function InvestmentDetail({ id }: { id: string }) {
  const s = useDb(); const item = s.opportunities.find((x) => x.id === id); const village = item && s.villages.find((v) => v.id === item.villageId); const [open, setOpen] = useState(false);
  if (!item) return <PageShell title="Peluang tidak ditemukan" eyebrow="Kemitraan"><EmptyState title="Data tidak tersedia" /></PageShell>;
  return <PageShell title={item.title} eyebrow={`${item.category} · ${village?.name}`}><div className="grid gap-8 lg:grid-cols-[1.3fr_.7fr]"><div className="space-y-6"><Photo src={item.image} alt={item.title} className="aspect-[16/8] rounded-3xl" /><div className="rounded-3xl border border-border bg-card p-6"><h2 className="text-xl font-semibold">Kebutuhan pengembangan</h2><ul className="mt-4 space-y-2">{item.needs.map((n) => <li key={n} className="flex gap-2 text-sm"><CheckCircle2 className="mt-0.5 size-4 text-primary" />{n}</li>)}</ul></div></div><aside className="h-fit rounded-3xl border border-border bg-card p-6"><p className="text-sm text-muted-foreground">Nilai estimasi</p><p className="mt-1 text-2xl font-bold text-primary">{item.value}</p><p className="mt-5 text-sm text-muted-foreground">Skema: {item.cooperation}</p><p className="mt-2 rounded-xl bg-secondary p-3 text-xs leading-relaxed">DESANUSA memfasilitasi penemuan mitra dan alur pengajuan. Penandatanganan dan otorisasi mengikuti proses hukum resmi desa.</p><Button className="mt-5 w-full" onClick={() => setOpen(true)}>Ajukan minat <ArrowRight /></Button></aside></div><Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto"><DialogTitle>Kirim proposal kemitraan</DialogTitle><ProposalForm opportunityId={item.id} onDone={() => setOpen(false)} /></DialogContent></Dialog></PageShell>;
}

export function NewsDetail({ id }: { id: string }) {
  const s = useDb(); const item = s.news.find((x) => x.id === id); const village = item && s.villages.find((v) => v.id === item.villageId);
  if (!item) return <PageShell title="Berita tidak ditemukan" eyebrow="Berita"><EmptyState title="Data tidak tersedia" /></PageShell>;
  return <PageShell title={item.title} eyebrow={`${item.category} · ${village?.name}`}><Photo src={item.image} alt={item.title} className="mb-8 aspect-[16/7] rounded-3xl" /><article className="mx-auto max-w-3xl space-y-5 text-lg leading-8 text-foreground/85">{item.excerpt}<p>{item.content}</p></article></PageShell>;
}

export function AboutPage() {
  return <PageShell title="Menghubungkan Potensi Desa" eyebrow="Tentang DESANUSA"><div className="grid gap-8 lg:grid-cols-2"><div className="space-y-5 text-lg leading-relaxed text-muted-foreground"><p>DESANUSA adalah platform publik untuk menjelajahi desa, mempertemukan produk lokal, dan memfasilitasi kolaborasi pembangunan Jawa Tengah.</p><p>DESANUSA bukan lembaga pemberi izin investasi. Setiap kemitraan tetap melalui musyawarah, verifikasi, dan prosedur resmi pemerintah desa serta mitra terkait.</p></div><Photo src="hero-jateng" alt="Pemandangan Jawa Tengah" className="aspect-[4/3] rounded-3xl" /></div><div className="mt-12 grid gap-5 md:grid-cols-3">{[{icon: MapPin,title:"Discover",text:"Temukan desa dan kekayaan lokal."},{icon: ShieldCheck,title:"Connect",text:"Hubungkan warga, UMKM, dan mitra."},{icon: Building2,title:"Develop",text:"Fasilitasi proposal dan pemantauan dampak."}].map((p) => <div key={p.title} className="rounded-3xl border border-border bg-card p-6"><p.icon className="size-7 text-primary" /><h2 className="mt-5 display text-3xl">{p.title}</h2><p className="mt-2 text-sm text-muted-foreground">{p.text}</p></div>)}</div></PageShell>;
}
