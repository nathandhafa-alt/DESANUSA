import { useState } from "react";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowRight, Clock3, MapPin, Phone, Ticket } from "lucide-react";
import { InvestmentCard, NewsCard, PotentialCard, TourismCard, UmkmCard } from "@/components/cards";
import { EmptyState } from "@/components/common/States";
import { Photo } from "@/components/common/Photo";
import { SectionHeading } from "@/components/common/SectionHeading";
import { MapComponent } from "@/components/maps/MapComponent";
import { Button } from "@/components/ui/button";
import { useVillageBySlug } from "@/hooks/use-data";
import { useDb } from "@/services/store";
import { ProposalForm } from "@/components/forms/ProposalForm";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { villageGoogleMapsUrl } from "@/services/villageData";
import { NewsArticlePage } from "@/components/public/NewsArticlePage";
import type { News, Opportunity, Potential, Tourism, Umkm, Village } from "@/types";
import { formatRegencyName } from "@/utils/format";
import { VILLAGE_SHORTCUTS } from "@/components/navigation/village-links";
import { whatsappUrl } from "@/utils/whatsapp";

function MobileVillageHome({
  village,
  tourism,
  umkm,
  potentials,
  opportunities,
  news,
}: {
  village: Village;
  tourism: Tourism[];
  umkm: Umkm[];
  potentials: Potential[];
  opportunities: Opportunity[];
  news: News[];
}) {
  return (
    <div className="md:hidden">
      <section className="relative min-h-[78svh] overflow-hidden">
        <Photo src={village.image} alt={village.name} eager className="absolute inset-0" />
        <div className="scrim-hero absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-scrim/80 via-transparent to-scrim/30" />
        <div className="container-page relative flex min-h-[78svh] flex-col justify-end pb-12 pt-24 text-on-image">
          <p className="eyebrow mb-3 text-gold">
            {formatRegencyName(village.regency)} · Kec. {village.district}
          </p>
          <h1 className="display max-w-[11ch] text-5xl leading-[0.92]">{village.name}</h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-on-image/85">{village.tagline}</p>
          {village.categories.length > 0 && (
            <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
              {village.categories.slice(0, 4).map((category) => (
                <span key={category} className="glass shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-on-image">
                  {category}
                </span>
              ))}
            </div>
          )}
          <Link
            to="/desa/$slug/wisata"
            params={{ slug: village.slug }}
            className="mt-5 inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-gold-foreground transition hover:brightness-110"
          >
            Jelajahi desa <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <nav aria-label="Jelajahi bagian desa" className="border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="container-page flex gap-2 overflow-x-auto py-3">
          {VILLAGE_SHORTCUTS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              params={{ slug: village.slug }}
              className="shrink-0 rounded-full border border-border bg-card/80 px-4 py-2 text-xs font-semibold text-muted-foreground transition hover:border-gold hover:text-gold"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      <section className="container-page pt-6">
        <Link
          to="/desa/$slug/profil"
          params={{ slug: village.slug }}
          className="block rounded-3xl border border-border bg-card p-5 transition hover:border-gold/60"
        >
          <p className="eyebrow text-gold">Sekilas desa</p>
          <div className="mt-3 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <h2 className="display text-2xl">{village.name}</h2>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{village.description}</p>
            </div>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-gold">
              <ArrowRight className="size-4" />
            </span>
          </div>
        </Link>
      </section>

      {tourism.length > 0 && (
        <section className="container-page pt-8">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-gold">Destinasi pilihan</p>
              <h2 className="display mt-2 text-3xl">Jelajahi desa</h2>
            </div>
            <Link to="/desa/$slug/wisata" params={{ slug: village.slug }} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-gold">
              Semua <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-3">
            {tourism.slice(0, 5).map((item) => (
              <div key={item.id} className="w-[78vw] max-w-xs shrink-0 snap-start">
                <TourismCard item={item} portal={village.slug} />
              </div>
            ))}
          </div>
        </section>
      )}

      {umkm.length > 0 && (
        <section className="container-page pt-8">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-gold">Karya warga</p>
              <h2 className="display mt-2 text-3xl">UMKM lokal</h2>
            </div>
            <Link to="/desa/$slug/umkm" params={{ slug: village.slug }} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-gold">
              Semua <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-3">
            {umkm.slice(0, 6).map((item) => (
              <div key={item.id} className="w-[70vw] max-w-[17rem] shrink-0 snap-start">
                <UmkmCard item={item} portal={village.slug} />
              </div>
            ))}
          </div>
        </section>
      )}

      {potentials.length > 0 && (
        <section className="container-page pt-8">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-gold">Potensi desa</p>
              <h2 className="display mt-2 text-3xl">Kekayaan lokal</h2>
            </div>
            <Link to="/desa/$slug/potensi" params={{ slug: village.slug }} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-gold">
              Semua <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-3">
            {potentials.slice(0, 5).map((item) => (
              <div key={item.id} className="w-[78vw] max-w-xs shrink-0 snap-start">
                <PotentialCard item={item} />
              </div>
            ))}
          </div>
        </section>
      )}

      {opportunities.length > 0 && (
        <section className="container-page pt-8">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-gold">Kemitraan</p>
              <h2 className="display mt-2 text-3xl">Peluang investasi</h2>
            </div>
            <Link to="/desa/$slug/investasi" params={{ slug: village.slug }} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-gold">
              Semua <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-3">
            {opportunities.slice(0, 5).map((item) => (
              <div key={item.id} className="w-[82vw] max-w-sm shrink-0 snap-start">
                <InvestmentCard item={item} portal={village.slug} />
              </div>
            ))}
          </div>
        </section>
      )}

      {news.length > 0 && (
        <section className="container-page py-8">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-gold">Cerita terbaru</p>
              <h2 className="display mt-2 text-3xl">Kabar desa</h2>
            </div>
            <Link to="/desa/$slug/berita" params={{ slug: village.slug }} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-gold">
              Semua <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="-mx-5 flex snap-x gap-5 overflow-x-auto px-5 pb-3">
            {news.slice(0, 5).map((item) => (
              <div key={item.id} className="w-[78vw] max-w-xs shrink-0 snap-start">
                <NewsCard item={item} portal={village.slug} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function VillageHome() {
  const { slug } = useParams({ strict: false });
  const s = useDb(); const village = useVillageBySlug(String(slug));
  if (!village) return <EmptyState title="Desa tidak ditemukan" />;
  const tourism = s.tourism.filter((x) => x.villageId === village.id);
  const umkm = s.umkm.filter((x) => x.villageId === village.id);
  const potentials = s.potentials.filter((x) => x.villageId === village.id);
  const opportunities = s.opportunities.filter((x) => x.villageId === village.id);
  const news = s.news.filter((x) => x.villageId === village.id);
  return (
    <div className="village-theme dark">
      <MobileVillageHome
        village={village}
        tourism={tourism}
        umkm={umkm}
        potentials={potentials}
        opportunities={opportunities}
        news={news}
      />
      <div className="hidden md:block">
        <section className="relative flex min-h-[92vh] items-end overflow-hidden">
          <Photo src={village.image} alt={village.name} eager className="absolute inset-0" />
          <div className="scrim-hero absolute inset-0" />
          <div className="container-page relative pb-16 pt-36 text-on-image">
            <p className="eyebrow mb-5 text-gold">{formatRegencyName(village.regency)} · {village.district}</p>
            <h1 className="display max-w-5xl text-[15vw] leading-[0.85] sm:text-8xl lg:text-[8rem]">{village.name}</h1>
            <p className="mt-7 max-w-2xl text-xl text-on-image/80">{village.tagline}</p>
            <div className="mt-8 flex gap-3"><Button asChild variant="gold" size="xl"><Link to="/desa/$slug/wisata" params={{ slug: village.slug }}>Jelajahi wisata <ArrowRight /></Link></Button></div>
          </div>
        </section>
        <section className="container-page py-20">
          <div className="grid gap-10 lg:grid-cols-[.7fr_1.3fr]"><p className="eyebrow text-gold">Sekilas desa</p><div><h2 className="display text-4xl md:text-6xl">{village.description}</h2><Link to="/desa/$slug/profil" params={{ slug: village.slug }} className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-gold">Profil lengkap <ArrowRight /></Link></div></div>
        </section>
        {tourism.length > 0 && <section className="container-page pb-20"><SectionHeading eyebrow="Destinasi pilihan" title="Temukan pengalaman di desa" action={<Button asChild variant="outline"><Link to="/desa/$slug/wisata" params={{ slug: village.slug }}>Semua wisata</Link></Button>} /><div className="grid gap-6 md:grid-cols-3">{tourism.slice(0,3).map((x) => <TourismCard key={x.id} item={x} portal={village.slug} />)}</div></section>}
        {potentials.length > 0 && <section className="bg-card py-20"><div className="container-page"><SectionHeading eyebrow="Potensi desa" title="Dari kekayaan yang tumbuh" /><div className="grid gap-5 md:grid-cols-3">{potentials.slice(0,3).map((x) => <PotentialCard key={x.id} item={x} />)}</div></div></section>}
        {umkm.length > 0 && <section className="container-page py-20"><SectionHeading eyebrow="UMKM lokal" title="Karya warga desa" /><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{umkm.map((x) => <UmkmCard key={x.id} item={x} portal={village.slug} />)}</div></section>}
        {opportunities.length > 0 && <section className="container-page pb-20"><SectionHeading eyebrow="Kemitraan" title="Peluang pengembangan" /><div className="grid gap-5">{opportunities.map((x) => <InvestmentCard key={x.id} item={x} portal={village.slug} />)}</div></section>}
        {news.length > 0 && <section className="container-page pb-20"><SectionHeading eyebrow="Cerita terbaru" title="Aktivitas & kabar desa" /><div className="grid gap-6 md:grid-cols-3">{news.slice(0,3).map((x) => <NewsCard key={x.id} item={x} portal={village.slug} />)}</div></section>}
        {(village.lat !== 0 || village.lng !== 0) && <section className="container-page pb-20"><MapComponent points={[{id:village.id,name:village.name,lat:village.lat,lng:village.lng,slug:village.slug}]} className="min-h-[420px]" /></section>}
      </div>
    </div>
  );
}

export function VillageProfile() {
  const { slug } = useParams({ strict: false }); const v = useVillageBySlug(String(slug)); if (!v) return <EmptyState title="Profil desa tidak ditemukan" />;
  const mapUrl = villageGoogleMapsUrl(v);
  return <div className="container-page py-16"><p className="eyebrow text-gold">Profil desa</p><h1 className="display mt-4 text-5xl md:text-7xl">{v.name}</h1><div className="mt-10 grid gap-8 lg:grid-cols-2"><Photo src={v.image} alt={v.name} className="aspect-[4/3] rounded-3xl" /><div className="space-y-6"><section><h2 className="text-xl font-semibold">Sejarah & gambaran umum</h2><p className="mt-3 leading-relaxed text-muted-foreground">{v.history || "Informasi sejarah belum diisi."}</p></section><section><h2 className="text-xl font-semibold">Visi</h2><p className="mt-2 text-muted-foreground">{v.vision || "Visi desa belum diisi."}</p></section><section><h2 className="text-xl font-semibold">Alamat kantor desa</h2><a href={mapUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex text-primary underline underline-offset-2">{v.address || `${v.name}, ${v.district}, ${v.regency}`} · Buka di Google Maps</a></section></div></div><div className="mt-10 grid gap-5 md:grid-cols-3">{v.mission.map((m, i) => <div key={m} className="rounded-2xl border border-border p-5"><p className="text-gold">0{i+1}</p><p className="mt-3 text-sm leading-relaxed">{m}</p></div>)}</div><div className="mt-10 grid gap-6 md:grid-cols-2"><section className="rounded-2xl border border-border p-6"><h2 className="text-xl font-semibold">Geografi</h2><p className="mt-3 text-muted-foreground">{v.geography || "Informasi wilayah belum diisi."}</p><p className="mt-4 text-sm">Luas {v.area || "—"} · Elevasi {v.altitude || "—"}</p></section><section className="rounded-2xl border border-border p-6"><h2 className="text-xl font-semibold">Demografi</h2><p className="mt-3">{v.population ? `${v.population.toLocaleString("id-ID")} jiwa` : "Jumlah penduduk belum diisi."}{v.households > 0 && ` · ${v.households.toLocaleString("id-ID")} KK`}</p><div className="mt-4 grid grid-cols-2 gap-3">{v.demographics.map((d) => <p key={d.label} className="text-sm text-muted-foreground">{d.label}: <span className="font-semibold text-foreground">{d.value}</span></p>)}</div></section></div>{(v.lat !== 0 || v.lng !== 0) && <div className="mt-10"><MapComponent points={[{id:v.id,name:v.name,lat:v.lat,lng:v.lng,slug:v.slug}]} className="min-h-[380px]" /><Button asChild variant="gold" className="mt-4"><a href={mapUrl} target="_blank" rel="noreferrer">Buka Maps <MapPin /></a></Button></div>}</div>;
}

export function VillagePotentialList() {
  const { slug } = useParams({ strict: false });
  const village = useVillageBySlug(String(slug));
  const s = useDb();
  const [q, setQ] = useState("");

  if (!village) return null;

  const query = q.trim().toLowerCase();
  const rows = s.potentials.filter(
    (item) =>
      item.villageId === village.id &&
      (!query ||
        item.title.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)),
  );

  return (
    <div className="container-page py-16">
      <p className="eyebrow text-gold">Potensi desa</p>
      <h1 className="display mt-4 text-5xl md:text-7xl">Kekayaan {village.name}</h1>
      <input
        value={q}
        onChange={(event) => setQ(event.target.value)}
        placeholder="Cari potensi…"
        className="mt-8 h-12 w-full max-w-md rounded-xl border border-border bg-card px-4 text-sm"
      />
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {rows.map((item) => <PotentialCard key={item.id} item={item} />)}
      </div>
    </div>
  );
}

export function VillageTourismList() { const {slug}=useParams({strict:false}); const v=useVillageBySlug(String(slug)); const s=useDb(); if(!v)return null; const rows=s.tourism.filter((x)=>x.villageId===v.id); return <div className="container-page py-16"><p className="eyebrow text-gold">Wisata desa</p><h1 className="display mt-4 text-5xl md:text-7xl">Destinasi di {v.name}</h1><div className="mt-8 grid gap-6 md:grid-cols-3">{rows.map((x)=><TourismCard key={x.id} item={x} portal={v.slug}/>)}</div></div>; }

export function VillageUmkmList() { const {slug}=useParams({strict:false}); const v=useVillageBySlug(String(slug)); const s=useDb(); if(!v)return null; const rows=s.umkm.filter((x)=>x.villageId===v.id); return <div className="container-page py-16"><p className="eyebrow text-gold">UMKM desa</p><h1 className="display mt-4 text-5xl md:text-7xl">Usaha warga {v.name}</h1><div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{rows.map((x)=><UmkmCard key={x.id} item={x} portal={v.slug}/>)}</div></div>; }

export function VillageInvestmentList() { const {slug}=useParams({strict:false}); const v=useVillageBySlug(String(slug)); const s=useDb(); if(!v)return null; const rows=s.opportunities.filter((x)=>x.villageId===v.id); return <div className="container-page py-16"><p className="eyebrow text-gold">Kemitraan</p><h1 className="display mt-4 text-5xl md:text-7xl">Peluang {v.name}</h1><div className="mt-8 grid gap-5">{rows.map((x)=><InvestmentCard key={x.id} item={x} portal={v.slug}/>)}</div></div>; }

export function VillageNewsList() { const {slug}=useParams({strict:false}); const v=useVillageBySlug(String(slug)); const s=useDb(); if(!v)return null; const rows=s.news.filter((x)=>x.villageId===v.id); return <div className="container-page py-16"><p className="eyebrow text-gold">Berita desa</p><h1 className="display mt-4 text-5xl md:text-7xl">Cerita dari {v.name}</h1><div className="mt-8 grid gap-6 md:grid-cols-3">{rows.map((x)=><NewsCard key={x.id} item={x} portal={v.slug}/>)}</div></div>; }

export function VillageContact() { const {slug}=useParams({strict:false}); const v=useVillageBySlug(String(slug)); const [sent,setSent]=useState(false); if(!v)return null; const mapUrl=villageGoogleMapsUrl(v); return <div className="container-page py-16"><p className="eyebrow text-gold">Kontak desa</p><h1 className="display mt-4 text-5xl md:text-7xl">Hubungi {v.name}</h1><div className="mt-10 grid gap-8 lg:grid-cols-2"><div className="space-y-4 rounded-3xl border border-border p-6"><p className="flex gap-3"><MapPin className="size-5 text-gold"/><a href={mapUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{v.address || `${v.name}, ${v.district}, ${v.regency}`} · Buka di Google Maps</a></p><p className="flex gap-3"><Phone className="size-5 text-gold"/>{v.phone || "Nomor telepon belum diatur"}</p><p>{v.email || "Email belum diatur"}</p></div><form className="rounded-3xl border border-border p-6" onSubmit={(e)=>{e.preventDefault();setSent(true)}}><input required placeholder="Nama" className="mb-3 h-11 w-full rounded-xl border border-border bg-card px-4"/><input required type="email" placeholder="Email" className="mb-3 h-11 w-full rounded-xl border border-border bg-card px-4"/><textarea required placeholder="Pesan" className="h-28 w-full rounded-xl border border-border bg-card p-4"/><Button className="mt-3" type="submit">Kirim pesan</Button>{sent&&<p className="mt-3 text-sm text-gold">Pesan tersimpan dalam simulasi lokal.</p>}</form></div>{(v.lat !== 0 || v.lng !== 0) && <MapComponent points={[{id:v.id,name:v.name,lat:v.lat,lng:v.lng,slug:v.slug}]} className="mt-10 min-h-[380px]" />}</div>; }

export function VillagePotentialDetail({ id }: { id: string }) {
  const s=useDb(); const item=s.potentials.find((x)=>x.id===id); if(!item)return <EmptyState title="Potensi tidak ditemukan"/>;
  return <article className="container-page py-16"><p className="eyebrow text-gold">{item.category}</p><h1 className="display mt-4 text-5xl md:text-7xl">{item.title}</h1><Photo src={item.image} alt={item.title} eager className="mt-10 aspect-[16/7] rounded-3xl"/><div className="mt-10 grid gap-6 md:grid-cols-3"><section className="rounded-2xl border border-border p-6"><h2 className="font-semibold">Deskripsi</h2><p className="mt-3 text-sm text-muted-foreground">{item.description}</p></section><section className="rounded-2xl border border-border p-6"><h2 className="font-semibold">Kondisi saat ini</h2><p className="mt-3 text-sm text-muted-foreground">{item.condition}</p></section><section className="rounded-2xl border border-border p-6"><h2 className="font-semibold">Pengembangan</h2><p className="mt-3 text-sm text-muted-foreground">{item.development}</p></section></div><p className="mt-6 rounded-2xl bg-card p-5 text-sm"><MapPin className="mr-2 inline size-4 text-gold"/>{item.location}</p></article>;
}

export function VillageTourismDetail({ id }: { id: string }) {
  const s=useDb(); const item=s.tourism.find((x)=>x.id===id); if(!item)return <EmptyState title="Wisata tidak ditemukan"/>;
  return <article className="container-page py-16"><p className="eyebrow text-gold">{item.category}</p><h1 className="display mt-4 text-5xl md:text-7xl">{item.name}</h1><Photo src={item.image} alt={item.name} eager className="mt-10 aspect-[16/7] rounded-3xl"/><div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_.6fr]"><div><p className="text-lg leading-relaxed text-muted-foreground">{item.description}</p><h2 className="mt-8 text-xl font-semibold">Fasilitas</h2><div className="mt-4 flex flex-wrap gap-2">{item.facilities.map((x)=><span key={x} className="rounded-full border border-border px-3 py-1.5 text-sm">{x}</span>)}</div></div><aside className="h-fit space-y-4 rounded-2xl border border-border p-6"><p className="flex gap-2"><Clock3 className="size-5 text-gold"/>{item.hours}</p><p className="flex gap-2"><Ticket className="size-5 text-gold"/>{item.ticket}</p><p className="text-sm text-muted-foreground">{item.accessibility}</p></aside></div></article>;
}

export function VillageUmkmDetail({ id }: { id: string }) {
  const state = useDb();
  const item = state.umkm.find((entry) => entry.id === id);
  const products = item ? state.products.filter((product) => product.umkmId === item.id) : [];
  if (!item) return <EmptyState title="UMKM tidak ditemukan" />;

  const contactWhatsApp = whatsappUrl(item.whatsapp);
  return (
    <article className="container-page py-16">
      <p className="eyebrow text-gold">{item.category}</p>
      <h1 className="display mt-4 text-5xl md:text-7xl">{item.name}</h1>
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <Photo
          src={item.image}
          alt={item.name}
          eager
          className="aspect-[4/3] rounded-3xl"
        />
        <div className="rounded-2xl border border-border p-6">
          <p className="text-muted-foreground">{item.description}</p>
          <p className="mt-5 text-sm">Pemilik: {item.owner}</p>
          <p className="mt-2 text-sm">{item.address}</p>
          <p className="mt-2 text-sm">
            WhatsApp:{" "}
            {contactWhatsApp ? (
              <a href={contactWhatsApp} target="_blank" rel="noreferrer">
                {item.whatsapp}
              </a>
            ) : (
              item.whatsapp || "Belum dicantumkan"
            )}
          </p>
        </div>
      </div>
      {products.length > 0 && (
        <>
          <h2 className="mt-12 text-3xl font-semibold">Katalog produk</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            {products.map((product) => (
              <div key={product.id} className="rounded-2xl border border-border p-3">
                <Photo
                  src={product.image}
                  alt={product.name}
                  className="aspect-square rounded-xl"
                />
                <p className="mt-3 font-semibold">{product.name}</p>
                <p className="text-sm text-gold">Rp{product.price.toLocaleString("id-ID")}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </article>
  );
}

export function VillageInvestmentDetail({ id }: { id: string }) {
  const s=useDb(); const item=s.opportunities.find((x)=>x.id===id); const [open,setOpen]=useState(false); if(!item)return <EmptyState title="Peluang tidak ditemukan"/>;
  return <article className="container-page py-16"><p className="eyebrow text-gold">{item.category}</p><h1 className="display mt-4 text-5xl md:text-7xl">{item.title}</h1><div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_.7fr]"><div><Photo src={item.image} alt={item.title} eager className="aspect-[16/8] rounded-3xl"/><p className="mt-6 leading-relaxed text-muted-foreground">{item.description}</p><h2 className="mt-8 text-xl font-semibold">Persyaratan kemitraan</h2><p className="mt-3 text-sm text-muted-foreground">{item.partnership}</p></div><aside className="h-fit rounded-2xl border border-border p-6"><p className="text-sm text-muted-foreground">Nilai estimasi</p><p className="mt-1 text-2xl font-bold text-gold">{item.value}</p><Button className="mt-6 w-full" variant="gold" onClick={()=>setOpen(true)}>Kirim proposal</Button></aside></div><Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto"><DialogTitle>Kirim proposal kemitraan</DialogTitle><ProposalForm opportunityId={item.id} onDone={()=>setOpen(false)}/></DialogContent></Dialog></article>;
}

export function VillageNewsDetail({ id }: { id: string }) {
  const s = useDb();
  const { slug } = useParams({ strict: false });
  const village = useVillageBySlug(String(slug));
  const item = s.news.find((newsItem) => newsItem.id === id && newsItem.villageId === village?.id);

  if (!item || !village) return <EmptyState title="Berita tidak ditemukan" />;
  return <NewsArticlePage item={item} village={village} portalSlug={village.slug} />;
}

export function VillageStatus() {
  const s=useDb(); const {slug}=useParams({strict:false}); const v=useVillageBySlug(String(slug)); const rows=s.proposals.filter((p)=>p.villageId===v?.id); return <div className="container-page py-16"><p className="eyebrow text-gold">Status pengajuan</p><h1 className="display mt-4 text-5xl">Proposal kemitraan</h1><div className="mt-8 grid gap-4">{rows.length?rows.map((p)=><div key={p.id} className="rounded-2xl border border-border p-5"><p className="font-semibold">{p.title}</p><p className="mt-1 text-sm text-muted-foreground">{p.status}</p><div className="mt-4 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-gold" style={{width:p.status==="Disetujui"?"100%":p.status==="Ditolak"?"20%":p.status==="Diskusi"?"65%":"35%"}}/></div></div>):<EmptyState title="Belum ada proposal" description="Proposal yang dikirim melalui portal desa akan tampil di sini."/>}</div></div>;
}
