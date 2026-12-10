import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Compass,
  FileText,
  Filter,
  MapPin,
  Mountain,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
} from "lucide-react";
import {
  InvestmentCard,
  NewsCard,
  PotentialCard,
  TourismCard,
  UmkmCard,
  VillageCard,
} from "@/components/cards";
import { EmptyState } from "@/components/common/States";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ProposalForm } from "@/components/forms/ProposalForm";
import { MapComponent } from "@/components/maps/MapComponent";
import { Photo } from "@/components/common/Photo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { MainLayout } from "@/layouts/MainLayout";
import { TourismDiscoveryPage } from "@/components/public/TourismDiscoveryPage";
import { UmkmDiscoveryPage } from "@/components/public/UmkmDiscoveryPage";
import { NewsArticlePage } from "@/components/public/NewsArticlePage";
import { useDb } from "@/services/store";
import type { News, Opportunity, Potential, Tourism, Umkm, Village } from "@/types";
import { formatRegencyName } from "@/utils/format";
import { whatsappUrl } from "@/utils/whatsapp";

type MobileDiscoveryType = "village" | "tourism" | "umkm" | "potential";
type ListingRow = Tourism | Umkm | Potential | Opportunity | News;

interface MobileDiscoveryItem {
  id: string;
  title: string;
  image: string;
  category: string;
  location: string;
  description: string;
  slug?: string;
  villageSlug?: string;
  featured?: boolean;
}

const MOBILE_DISCOVERY_TABS = [
  { to: "/desa", label: "Jelajahi", icon: Compass },
  { to: "/wisata", label: "Wisata", icon: Mountain },
  { to: "/umkm", label: "UMKM", icon: Store },
  { to: "/potensi", label: "Potensi", icon: Sparkles },
] as const;

function PageShell({
  title,
  eyebrow,
  children,
  mobileDiscovery,
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  mobileDiscovery?: ReactNode;
}) {
  return (
    <MainLayout>
      <section className={`container-page ${mobileDiscovery ? "py-7 md:py-16" : "py-12 md:py-16"}`}>
        {eyebrow && (
          <p
            className={
              mobileDiscovery ? "eyebrow mb-2 text-sage md:mb-4" : "eyebrow mb-4 text-sage"
            }
          >
            {eyebrow}
          </p>
        )}
        <h1
          className={`display max-w-4xl text-foreground ${mobileDiscovery ? "text-[1.85rem] leading-tight md:text-7xl" : "text-5xl md:text-7xl"}`}
        >
          {title}
        </h1>
        {mobileDiscovery ? (
          <>
            <div className="mt-6 md:hidden">{mobileDiscovery}</div>
            <div className="mt-10 hidden md:block">{children}</div>
          </>
        ) : (
          <div className="mt-10">{children}</div>
        )}
      </section>
    </MainLayout>
  );
}

function MobileDiscoveryTabs({ activePath }: { activePath: string }) {
  return (
    <nav aria-label="Jelajahi DESANUSA" className="grid grid-cols-4 gap-2">
      {MOBILE_DISCOVERY_TABS.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: true }}
          className="flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-2xl border border-border bg-card text-muted-foreground shadow-sm transition active:scale-[0.98]"
          activeProps={{ className: "border-primary/20 bg-primary/10 text-primary" }}
          aria-current={activePath === to ? "page" : undefined}
        >
          <Icon className="size-4" strokeWidth={2.2} />
          <span className="text-[10px] font-semibold leading-none">{label}</span>
        </Link>
      ))}
    </nav>
  );
}

function MobileDiscoveryControls({
  search,
  onSearchChange,
  placeholder,
  category,
  categories,
  onCategoryChange,
  categoryLabel = "Semua kategori",
}: {
  search: string;
  onSearchChange: (value: string) => void;
  placeholder: string;
  category: string;
  categories: string[];
  onCategoryChange: (value: string) => void;
  categoryLabel?: string;
}) {
  return (
    <div className="flex gap-2">
      <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-card px-4 shadow-sm focus-within:border-primary/40">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
        />
      </label>
      {categories.length > 0 && (
        <label className="relative flex size-12 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm">
          <Filter className="size-4" />
          <span className="sr-only">{categoryLabel}</span>
          <select
            aria-label={categoryLabel}
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            <option value="">{categoryLabel}</option>
            {categories.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}

function MobileDiscoveryLink({
  item,
  type,
  className,
  children,
}: {
  item: MobileDiscoveryItem;
  type: MobileDiscoveryType;
  className: string;
  children: ReactNode;
}) {
  if (type === "village" && item.slug) {
    return (
      <Link to="/desa/$slug" params={{ slug: item.slug }} className={className}>
        {children}
      </Link>
    );
  }
  if (type === "tourism") {
    return (
      <Link to="/wisata/$id" params={{ id: item.id }} className={className}>
        {children}
      </Link>
    );
  }
  if (type === "umkm") {
    return (
      <Link to="/umkm/$id" params={{ id: item.id }} className={className}>
        {children}
      </Link>
    );
  }
  if (type === "potential" && item.villageSlug) {
    return (
      <Link
        to="/desa/$slug/potensi/$id"
        params={{ slug: item.villageSlug, id: item.id }}
        className={className}
      >
        {children}
      </Link>
    );
  }
  return <div className={className}>{children}</div>;
}

function MobileDiscoveryExperience({
  items,
  type,
  activePath,
  search,
  onSearchChange,
  placeholder,
  category,
  categories,
  onCategoryChange,
  categoryLabel,
}: {
  items: MobileDiscoveryItem[];
  type: MobileDiscoveryType;
  activePath: string;
  search: string;
  onSearchChange: (value: string) => void;
  placeholder: string;
  category: string;
  categories: string[];
  onCategoryChange: (value: string) => void;
  categoryLabel?: string;
}) {
  const featured = items.find((item) => item.featured) ?? items[0];
  const otherItems = featured ? items.filter((item) => item.id !== featured.id) : [];

  return (
    <div className="space-y-6">
      <MobileDiscoveryControls
        search={search}
        onSearchChange={onSearchChange}
        placeholder={placeholder}
        category={category}
        categories={categories}
        onCategoryChange={onCategoryChange}
        categoryLabel={categoryLabel}
      />
      <MobileDiscoveryTabs activePath={activePath} />
      {!featured ? (
        <EmptyState title="Belum ada hasil" description="Coba ubah pencarian atau kategori." />
      ) : (
        <>
          <section aria-label="Pilihan unggulan">
            <div className="mb-3 flex items-end justify-between">
              <div>
                <p className="eyebrow text-primary">Pilihan untuk Anda</p>
                <h2 className="mt-1 text-sm font-semibold text-foreground">Unggulan</h2>
              </div>
              <span className="text-xs text-muted-foreground">{items.length} pilihan</span>
            </div>
            <MobileDiscoveryLink
              item={featured}
              type={type}
              className="group relative block aspect-[1.55] overflow-hidden rounded-3xl bg-muted shadow-soft"
            >
              <Photo src={featured.image} alt={featured.title} className="img-zoom" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/5" />
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold text-foreground shadow-sm">
                {featured.category || "Rekomendasi"}
              </span>
              <span className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-white/90 text-foreground shadow-sm transition group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowUpRight className="size-4" />
              </span>
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="mb-1 flex items-center gap-1 text-[10px] text-white/80">
                  <MapPin className="size-3" />
                  {featured.location}
                </p>
                <h3 className="display line-clamp-2 text-xl leading-tight">{featured.title}</h3>
                <p className="mt-1 line-clamp-1 text-xs text-white/75">{featured.description}</p>
              </div>
            </MobileDiscoveryLink>
          </section>
          {otherItems.length > 0 && (
            <section aria-label="Pilihan lainnya">
              <div className="mb-3 flex items-end justify-between">
                <h2 className="text-sm font-semibold text-foreground">Jelajahi lainnya</h2>
                <span className="text-[10px] text-muted-foreground">Geser untuk melihat</span>
              </div>
              <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {otherItems.map((item) => (
                  <MobileDiscoveryLink
                    key={item.id}
                    item={item}
                    type={type}
                    className="group relative aspect-[0.88] w-32 shrink-0 snap-start overflow-hidden rounded-2xl bg-muted shadow-sm"
                  >
                    <Photo src={item.image} alt={item.title} className="img-zoom" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                    <span className="absolute left-2 top-2 rounded-full bg-black/35 px-2 py-1 text-[9px] font-medium text-white backdrop-blur-sm">
                      {item.category}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-2.5 text-white">
                      <p className="line-clamp-1 text-[9px] text-white/75">{item.location}</p>
                      <h3 className="mt-0.5 line-clamp-2 text-xs font-semibold leading-tight">
                        {item.title}
                      </h3>
                    </div>
                  </MobileDiscoveryLink>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function villageMobileItems(rows: Village[]): MobileDiscoveryItem[] {
  return rows.map((village) => ({
    id: village.id,
    slug: village.slug,
    title: village.name,
    image: village.image,
    category: village.categories[0] ?? "Desa",
    location: `${formatRegencyName(village.regency)} · Kec. ${village.district}`,
    description: village.tagline || village.description,
    featured: village.featured,
  }));
}

function listingMobileItems(
  rows: ListingRow[],
  type: "tourism" | "umkm" | "potential",
  villages: Village[],
): MobileDiscoveryItem[] {
  return rows.flatMap((row) => {
    const village = villages.find((item) => item.id === row.villageId);
    if (type === "potential" && !village) return [];
    return [
      {
        id: row.id,
        villageSlug: village?.slug,
        title: "title" in row ? row.title : row.name,
        image: row.image,
        category: row.category,
        location: village ? `${village.name} · ${formatRegencyName(village.regency)}` : "",
        description: row.description ?? "",
        featured: "featured" in row ? row.featured : undefined,
      },
    ];
  });
}

function ListingCard({ item }: { item: ListingRow }) {
  if ("hours" in item) return <TourismCard item={item} />;
  if ("owner" in item) return <UmkmCard item={item} />;
  if ("condition" in item) return <PotentialCard item={item} showVillage />;
  if ("cooperation" in item) return <InvestmentCard item={item} />;
  return <NewsCard item={item} />;
}

export function VillageDirectory() {
  const s = useDb();
  const [q, setQ] = useState("");
  const [regency, setRegency] = useState("");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const regencies = [...new Set(s.villages.map((v) => v.regency))];
  const rows = s.villages.filter(
    (v) =>
      (!regency || v.regency === regency) &&
      (!q.trim() ||
        `${v.name} ${v.regency} ${v.district} ${v.categories.join(" ")}`
          .toLowerCase()
          .includes(q.toLowerCase())),
  );
  return (
    <PageShell
      title="Jelajahi Desa Jawa Tengah"
      eyebrow="Direktori desa"
      mobileDiscovery={
        <MobileDiscoveryExperience
          items={villageMobileItems(rows)}
          type="village"
          activePath="/desa"
          search={q}
          onSearchChange={setQ}
          placeholder="Cari desa atau kabupaten…"
          category={regency}
          categories={regencies}
          onCategoryChange={setRegency}
          categoryLabel="Semua kabupaten"
        />
      }
    >
      <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 md:flex-row">
        <label className="relative flex-1">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari desa, kabupaten, atau potensi…"
            className="h-11 w-full rounded-xl border border-input bg-background pl-11 pr-4 text-sm outline-none"
          />
        </label>
        <select
          value={regency}
          onChange={(e) => setRegency(e.target.value)}
          className="h-11 rounded-xl border border-input bg-background px-4 text-sm"
        >
          <option value="">Semua kabupaten</option>
          {regencies.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <Button variant="outline" onClick={() => setLayout(layout === "grid" ? "list" : "grid")}>
          {layout === "grid" ? "Tampilan daftar" : "Tampilan grid"}
        </Button>
      </div>
      {rows.length ? (
        <div
          className={layout === "grid" ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3" : "grid gap-5"}
        >
          {rows.map((v) => (
            <VillageCard key={v.id} village={v} layout={layout} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Desa tidak ditemukan"
          description="Coba kata kunci atau kabupaten lain."
        />
      )}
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
        <Button variant={!regency ? "default" : "outline"} onClick={() => setRegency("")}>
          Seluruh provinsi
        </Button>
        {regencies.map((r) => (
          <Button
            key={r}
            variant={regency === r ? "default" : "outline"}
            onClick={() => setRegency(r)}
          >
            {r}
          </Button>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
        <MapComponent
          points={villages.map((v) => ({
            id: v.id,
            name: v.name,
            lat: v.lat,
            lng: v.lng,
            slug: v.slug,
          }))}
          className="min-h-[440px]"
        />
        <div className="grid content-start gap-3">
          {villages.map((v) => (
            <Link
              key={v.id}
              to="/desa/$slug"
              params={{ slug: v.slug }}
              className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition hover:-translate-y-0.5 hover:shadow-soft"
            >
              <Photo src={v.image} alt={v.name} className="size-16 rounded-xl" />
              <div>
                <p className="font-semibold">{v.name}</p>
                <p className="text-xs text-muted-foreground">
                  Kec. {v.district} · {formatRegencyName(v.regency)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </PageShell>
  );
}

function ListingShell({
  title,
  eyebrow,
  searchPlaceholder,
  rows,
  type,
}: {
  title: string;
  eyebrow: string;
  searchPlaceholder: string;
  rows: ListingRow[];
  type: "tourism" | "umkm" | "potential" | "investment" | "news";
}) {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const categories = [...new Set(rows.map((r) => r.category))];
  const filtered = rows.filter(
    (r) =>
      (!category || r.category === category) &&
      (!q.trim() || JSON.stringify(r).toLowerCase().includes(q.toLowerCase())),
  );
  const hasMobileDiscovery = type === "tourism" || type === "umkm" || type === "potential";
  const villages = useDb().villages;
  const mobileType: "tourism" | "umkm" | "potential" | null =
    type === "tourism" || type === "umkm" || type === "potential" ? type : null;
  const mobilePath = type === "tourism" ? "/wisata" : type === "umkm" ? "/umkm" : "/potensi";
  return (
    <PageShell
      title={title}
      eyebrow={eyebrow}
      mobileDiscovery={
        hasMobileDiscovery && mobileType ? (
          <MobileDiscoveryExperience
            items={listingMobileItems(filtered, mobileType, villages)}
            type={mobileType}
            activePath={mobilePath}
            search={q}
            onSearchChange={setQ}
            placeholder={searchPlaceholder}
            category={category}
            categories={categories}
            onCategoryChange={setCategory}
          />
        ) : undefined
      }
    >
      <div className="mb-8 flex flex-col gap-3 md:flex-row">
        <label className="relative flex-1">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-11 w-full rounded-xl border border-input bg-card pl-11 pr-4 text-sm outline-none"
          />
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-11 rounded-xl border border-input bg-card px-4 text-sm"
        >
          <option value="">Semua kategori</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      {filtered.length ? (
        <div
          className={
            type === "investment" ? "grid gap-5" : "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {filtered.map((r) => (
            <ListingCard key={r.id} item={r} />
          ))}
        </div>
      ) : (
        <EmptyState title="Belum ada hasil" description="Coba ubah pencarian atau kategori." />
      )}
    </PageShell>
  );
}

export function TourismDiscovery() {
  return <TourismDiscoveryPage />;
}
export function UmkmDiscovery() {
  return <UmkmDiscoveryPage />;
}
export function PotentialDiscovery() {
  const s = useDb();
  return (
    <ListingShell
      title="Potensi Desa"
      eyebrow="Peluang pengembangan"
      searchPlaceholder="Cari potensi desa…"
      rows={s.potentials}
      type="potential"
    />
  );
}
export function InvestmentDiscovery() {
  const s = useDb();
  return (
    <ListingShell
      title="Peluang Investasi & Kemitraan"
      eyebrow="Kolaborasi pembangunan"
      searchPlaceholder="Cari peluang kemitraan…"
      rows={s.opportunities}
      type="investment"
    />
  );
}
export function NewsDiscovery() {
  const s = useDb();
  return (
    <ListingShell
      title="Berita & Cerita Desa"
      eyebrow="Informasi terkini"
      searchPlaceholder="Cari berita atau kegiatan…"
      rows={[...s.news].sort((a, b) => b.date.localeCompare(a.date))}
      type="news"
    />
  );
}

export function TourismDetail({ id }: { id: string }) {
  const s = useDb();
  const item = s.tourism.find((x) => x.id === id);
  const village = item && s.villages.find((v) => v.id === item.villageId);
  if (!item)
    return (
      <PageShell title="Wisata tidak ditemukan" eyebrow="Destinasi">
        <EmptyState title="Data tidak tersedia" />
      </PageShell>
    );
  return (
    <PageShell title={item.name} eyebrow={`${item.category} · ${village?.name}`}>
      <div className="grid gap-8 lg:grid-cols-[1.4fr_.6fr]">
        <Photo src={item.image} alt={item.name} className="aspect-[16/10] rounded-3xl" />
        <aside className="space-y-4 rounded-3xl border border-border bg-card p-6">
          <p>
            <MapPin className="mr-2 inline size-4" />
            {village?.name}
            {village ? `, ${formatRegencyName(village.regency)}` : ""}
          </p>
          <p>Jam: {item.hours}</p>
          <p>Tiket: {item.ticket}</p>
          {village ? (
            <Button asChild>
              <Link to="/desa/$slug" params={{ slug: village.slug }}>
                Kunjungi portal desa
              </Link>
            </Button>
          ) : (
            <Button disabled>Portal desa belum tersedia</Button>
          )}
        </aside>
      </div>
    </PageShell>
  );
}

export function UmkmDetail({ id }: { id: string }) {
  const s = useDb();
  const item = s.umkm.find((x) => x.id === id);
  const village = item && s.villages.find((v) => v.id === item.villageId);
  const products = item ? s.products.filter((p) => p.umkmId === item.id) : [];
  if (!item)
    return (
      <PageShell title="UMKM tidak ditemukan" eyebrow="Usaha lokal">
        <EmptyState title="Data tidak tersedia" />
      </PageShell>
    );
  const contactWhatsApp = whatsappUrl(item.whatsapp);
  return (
    <PageShell title={item.name} eyebrow={`${item.category} · ${village?.name}`}>
      <div className="grid gap-8 lg:grid-cols-2">
        <Photo src={item.image} alt={item.name} className="aspect-[4/3] rounded-3xl" />
        <div className="rounded-3xl border border-border bg-card p-6">
          <p className="leading-relaxed text-muted-foreground">{item.description}</p>
          <div className="mt-5 space-y-2 text-sm">
            <p>
              <Building2 className="mr-2 inline size-4" />
              Pemilik: {item.owner}
            </p>
            <p>
              <MapPin className="mr-2 inline size-4" />
              {item.address}
            </p>
            <p>
              WhatsApp:{" "}
              {contactWhatsApp ? (
                <a href={contactWhatsApp} target="_blank" rel="noreferrer" className="underline">
                  {item.whatsapp}
                </a>
              ) : (
                item.whatsapp || "Belum dicantumkan"
              )}
            </p>
          </div>
        </div>
      </div>
      {products.length > 0 && <SectionHeading eyebrow="Katalog" title="Produk yang tersedia" />}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {products.map((p) => (
          <div key={p.id} className="rounded-2xl border border-border bg-card p-3">
            <Photo src={p.image} alt={p.name} className="aspect-square rounded-xl" />
            <p className="mt-3 font-semibold">{p.name}</p>
            <p className="text-sm text-primary">Rp{p.price.toLocaleString("id-ID")}</p>
          </div>
        ))}
      </div>
    </PageShell>
  );
}

export function InvestmentDetail({ id }: { id: string }) {
  const s = useDb();
  const item = s.opportunities.find((opportunity) => opportunity.id === id);
  const village = item && s.villages.find((v) => v.id === item.villageId);
  const [open, setOpen] = useState(false);

  if (!item) {
    return (
      <PageShell title="Peluang tidak ditemukan" eyebrow="Kemitraan">
        <EmptyState title="Data tidak tersedia" />
      </PageShell>
    );
  }

  const isClosed = item.status === "Ditutup";
  const needs = item.needs ?? [];

  return (
    <PageShell title={item.title} eyebrow={`${item.category} · ${village?.name}`}>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(17rem,.7fr)]">
        <div className="min-w-0 space-y-6">
          <div className="relative aspect-video max-h-[28rem] overflow-hidden rounded-3xl bg-muted">
            <Photo src={item.image} alt={item.title} eager className="absolute inset-0" />
          </div>
          {item.description && (
            <p className="max-w-prose leading-relaxed text-muted-foreground">{item.description}</p>
          )}
          <div className="rounded-3xl border border-border bg-card p-5 md:p-6">
            <h2 className="text-xl font-semibold">Kebutuhan pengembangan</h2>
            {needs.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {needs.map((need) => (
                  <li key={need} className="flex gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{need}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Belum ada rincian kebutuhan pengembangan yang dicantumkan.
              </p>
            )}
          </div>
        </div>
        <aside className="h-fit rounded-3xl border border-border bg-card p-6">
          {isClosed && (
            <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              Sudah Bermitra
            </span>
          )}
          <p className="mt-3 text-sm text-muted-foreground">Nilai estimasi</p>
          <p className="mt-1 text-2xl font-bold text-primary">{item.value}</p>
          <p className="mt-5 text-sm text-muted-foreground">Skema: {item.cooperation}</p>
          <p className="mt-2 rounded-xl bg-secondary p-3 text-xs leading-relaxed">
            DESANUSA memfasilitasi penemuan mitra dan alur pengajuan. Penandatanganan dan otorisasi
            mengikuti proses hukum resmi desa.
          </p>
          {isClosed ? (
            <p className="mt-5 rounded-xl border border-border p-3 text-sm text-muted-foreground">
              Peluang ini telah ditutup karena kerja sama dengan investor sudah disetujui.
            </p>
          ) : (
            <Button className="mt-5 w-full" onClick={() => setOpen(true)}>
              Ajukan minat <ArrowRight />
            </Button>
          )}
        </aside>
      </div>
      {!isClosed && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
            <DialogTitle>Kirim proposal kemitraan</DialogTitle>
            <ProposalForm opportunityId={item.id} onDone={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      )}
    </PageShell>
  );
}

export function NewsDetail({ id }: { id: string }) {
  const s = useDb();
  const item = s.news.find((newsItem) => newsItem.id === id);
  const village = item && s.villages.find((v) => v.id === item.villageId);

  if (!item) {
    return (
      <PageShell title="Berita tidak ditemukan" eyebrow="Berita">
        <EmptyState title="Data tidak tersedia" />
      </PageShell>
    );
  }

  return <NewsArticlePage item={item} village={village} />;
}

export function AboutPage() {
  return (
    <PageShell title="Menghubungkan Potensi Desa" eyebrow="Tentang DESANUSA">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-5 text-lg leading-relaxed text-muted-foreground">
          <p>
            DESANUSA adalah platform publik untuk menjelajahi desa, mempertemukan produk lokal, dan
            memfasilitasi kolaborasi pembangunan Jawa Tengah.
          </p>
          <p>
            DESANUSA bukan lembaga pemberi izin investasi. Setiap kemitraan tetap melalui
            musyawarah, verifikasi, dan prosedur resmi pemerintah desa serta mitra terkait.
          </p>
        </div>
        <Photo
          src="hero-jateng"
          alt="Pemandangan Jawa Tengah"
          className="aspect-[4/3] rounded-3xl"
        />
      </div>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {[
          { icon: MapPin, title: "Discover", text: "Temukan desa dan kekayaan lokal." },
          { icon: ShieldCheck, title: "Connect", text: "Hubungkan warga, UMKM, dan mitra." },
          { icon: Building2, title: "Develop", text: "Fasilitasi proposal dan pemantauan dampak." },
        ].map((p) => (
          <div key={p.title} className="rounded-3xl border border-border bg-card p-6">
            <p.icon className="size-7 text-primary" />
            <h2 className="mt-5 display text-3xl">{p.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{p.text}</p>
          </div>
        ))}
      </div>
    </PageShell>
  );
}
