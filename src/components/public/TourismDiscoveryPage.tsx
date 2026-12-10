import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin, MapPinned, Search, Ticket } from "lucide-react";
import { useMemo, useState } from "react";
import { Photo } from "@/components/common/Photo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { MainLayout } from "@/layouts/MainLayout";
import { useDb } from "@/services/store";
import type { Tourism } from "@/types";
import { cn } from "@/lib/utils";
import { formatRegencyName } from "@/utils/format";

const categoryLabel = (category: string) =>
  category === "Alam" ? "Wisata Alam" : category === "Bahari" ? "Wisata Bahari" : category;

export function TourismDiscoveryPage() {
  const { tourism, villages } = useDb();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [selected, setSelected] = useState<Tourism | null>(null);
  const categories = useMemo(() => [...new Set(tourism.map((item) => item.category))], [tourism]);
  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("id");
    return tourism.filter((item) => {
      const village = villages.find((entry) => entry.id === item.villageId);
      const matchesCategory = category === "Semua" || item.category === category;
      const searchable = [
        item.name,
        item.category,
        item.description,
        item.ticket,
        village?.name,
        village?.district,
        village?.regency,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("id");
      return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [category, query, tourism, villages]);
  const featured = filtered.find((item) => item.featured) ?? filtered[0];

  const openDetails = (item: Tourism) => setSelected(item);
  const villageFor = (item: Tourism) => villages.find((village) => village.id === item.villageId);
  const locationFor = (item: Tourism) => {
    const village = villageFor(item);
    return village ? `${village.name}, ${formatRegencyName(village.regency)}` : "Jawa Tengah";
  };

  return (
    <MainLayout>
      <div className="container-page space-y-8 py-8 md:space-y-12 md:py-12">
        <section className="space-y-5 md:space-y-7" aria-labelledby="tourism-heading">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-8">
            <div className="max-w-2xl">
              <p className="eyebrow mb-2 text-primary/80">Wisata unggulan</p>
              <h1
                id="tourism-heading"
                className="news-display text-balance text-[32px] font-medium leading-[1.12] tracking-[-0.02em] text-foreground md:text-5xl md:leading-[1.12]"
              >
                Wisata yang layak dituju
              </h1>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted-foreground md:mt-4 md:text-base">
                Temukan perbukitan berkabut, curug tersembunyi, dan telaga tenang yang dikelola
                langsung oleh warga desa di Jawa Tengah.
              </p>
              <a
                href="#wisata-list"
                className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground shadow-sm transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:mt-4"
              >
                Semua wisata <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>
            <label className="relative flex w-full shrink-0 items-center md:max-w-[20rem]">
              <span className="sr-only">Cari wisata</span>
              <Search
                className="pointer-events-none absolute left-4 size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari bukit, curug, atau kabupaten..."
                className="h-11 w-full rounded-full border border-border bg-card pl-11 pr-4 text-xs text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 md:h-12 md:text-sm"
              />
            </label>
          </div>

          <div className="flex flex-col gap-3 border-t border-border/70 pt-4 md:flex-row md:flex-wrap md:items-center md:justify-between">
            <div
              className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1 md:flex-wrap"
              role="group"
              aria-label="Filter kategori wisata"
            >
              {["Semua", ...categories].map((itemCategory) => {
                const active = category === itemCategory;
                return (
                  <button
                    key={itemCategory}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(itemCategory)}
                    className={cn(
                      "shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-card text-foreground hover:bg-secondary",
                    )}
                  >
                    {itemCategory === "Semua" ? "Semua" : categoryLabel(itemCategory)}
                  </button>
                );
              })}
            </div>
            <p className="text-xs tabular-nums text-muted-foreground" aria-live="polite">
              Menampilkan {filtered.length} wisata
            </p>
          </div>
        </section>

        {featured && (
          <section aria-label="Wisata sorotan">
            <article className="grid overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-shadow hover:shadow-soft md:grid-cols-12 md:rounded-3xl">
              <button
                type="button"
                onClick={() => openDetails(featured)}
                aria-label={`Lihat detail ${featured.name}`}
                className="group relative block aspect-[4/3] overflow-hidden bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary md:col-span-7 md:aspect-auto md:min-h-[22rem]"
              >
                <Photo src={featured.image} alt={featured.name} eager className="img-zoom" />
                <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-md md:left-6 md:top-6">
                  Sorotan pekan ini
                </span>
              </button>
              <div className="flex flex-col justify-between gap-6 p-5 md:col-span-5 md:p-8 lg:p-10">
                <div>
                  <p className="eyebrow mb-2 text-primary/80">{categoryLabel(featured.category)}</p>
                  <h2 className="news-display text-2xl font-medium leading-tight text-foreground md:text-3xl">
                    {featured.name}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:mt-4 md:text-base">
                    {featured.description}
                  </p>
                </div>
                <div className="space-y-4 border-t border-border/70 pt-4">
                  <DestinationMeta location={locationFor(featured)} ticket={featured.ticket} />
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => openDetails(featured)} className="min-h-10">
                      Lihat detail
                    </Button>
                    <Button asChild variant="outline" className="min-h-10">
                      <Link to="/wisata/$id" params={{ id: featured.id }}>
                        Detail lengkap <ArrowUpRight aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          </section>
        )}

        <section id="wisata-list" aria-label="Daftar wisata" className="scroll-mt-24 space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-primary/80">Jelajahi Jawa Tengah</p>
              <h2 className="news-display mt-1 text-xl font-medium text-foreground md:text-2xl">
                Semua wisata
              </h2>
            </div>
            <span className="pb-0.5 text-xs tabular-nums text-muted-foreground">
              {filtered.length} wisata
            </span>
          </div>

          {filtered.length ? (
            <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {filtered.map((item) => (
                <TourismCardItem
                  key={item.id}
                  item={item}
                  location={locationFor(item)}
                  onOpen={() => openDetails(item)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-secondary/60 px-5 py-10 text-center">
              <MapPinned className="size-8 text-primary" aria-hidden="true" />
              <h3 className="font-semibold text-foreground">Belum ada wisata yang cocok</h3>
              <p className="text-sm text-muted-foreground">
                Coba ubah kata kunci atau pilih kategori wisata lainnya.
              </p>
              <Button
                variant="outline"
                className="mt-2"
                onClick={() => {
                  setQuery("");
                  setCategory("Semua");
                }}
              >
                Tampilkan semua
              </Button>
            </div>
          )}
        </section>
      </div>

      <TourismQuickDetails
        item={selected}
        location={selected ? locationFor(selected) : ""}
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </MainLayout>
  );
}

function DestinationMeta({ location, ticket }: { location: string; ticket: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
        {location}
      </span>
      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
        <Ticket className="size-4 shrink-0 text-primary" aria-hidden="true" />
        {ticket}
      </span>
    </div>
  );
}

function TourismCardItem({
  item,
  location,
  onOpen,
}: {
  item: Tourism;
  location: string;
  onOpen: () => void;
}) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-soft">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Lihat detail ${item.name}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
      >
        <Photo src={item.image} alt={item.name} className="img-zoom" />
        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
          {categoryLabel(item.category)}
        </span>
      </button>
      <div className="flex flex-1 flex-col gap-3 p-4 md:p-5">
        <div className="flex-1">
          <h3 className="news-display text-lg font-medium text-foreground md:text-xl">
            {item.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground md:text-sm">
            {item.description}
          </p>
        </div>
        <DestinationMeta location={location} ticket={item.ticket} />
        <Button variant="outline" onClick={onOpen} className="mt-1 w-full text-xs md:text-sm">
          Lihat detail
        </Button>
      </div>
    </article>
  );
}

function TourismQuickDetails({
  item,
  location,
  open,
  onOpenChange,
}: {
  item: Tourism | null;
  location: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const mapUrl =
    item && (item.lat !== 0 || item.lng !== 0)
      ? `https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`
      : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-auto bottom-0 max-h-[90dvh] w-full max-w-2xl translate-y-0 gap-0 overflow-y-auto rounded-t-3xl p-0 sm:top-1/2 sm:bottom-auto sm:translate-y-[-50%] sm:rounded-2xl">
        {item && (
          <>
            <div className="relative aspect-[16/9] overflow-hidden bg-muted">
              <Photo src={item.image} alt={item.name} className="absolute inset-0" />
            </div>
            <div className="space-y-4 p-5 md:space-y-5 md:p-8">
              <div className="flex items-center justify-between gap-3">
                <p className="eyebrow text-primary/80">{categoryLabel(item.category)}</p>
                <p className="text-xs text-muted-foreground">{item.hours}</p>
              </div>
              <DialogTitle className="news-display text-2xl font-medium text-foreground md:text-3xl">
                {item.name}
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-muted-foreground md:text-base">
                {item.description}
              </DialogDescription>
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-secondary/70 p-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Lokasi
                  </p>
                  <p className="text-xs font-medium text-foreground md:text-sm">{location}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Tiket masuk
                  </p>
                  <p className="text-xs font-semibold text-foreground md:text-sm">{item.ticket}</p>
                </div>
              </div>
              {item.facilities.length > 0 && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  <span className="font-semibold text-foreground">Fasilitas: </span>
                  {item.facilities.join(", ")}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-2 pt-1">
                {mapUrl && (
                  <Button asChild variant="outline">
                    <a href={mapUrl} target="_blank" rel="noreferrer">
                      <MapPinned aria-hidden="true" /> Buka rute
                    </a>
                  </Button>
                )}
                <Button asChild>
                  <Link to="/wisata/$id" params={{ id: item.id }}>
                    Detail lengkap <ArrowUpRight aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
