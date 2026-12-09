import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin, MessageCircle, Search, Store, Tag } from "lucide-react";
import { useMemo, useState } from "react";
import { Photo } from "@/components/common/Photo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { MainLayout } from "@/layouts/MainLayout";
import { useDb } from "@/services/store";
import type { Product, Umkm, Village } from "@/types";
import { cn } from "@/lib/utils";
import { formatRegencyName, rupiah } from "@/utils/format";

interface ProductListing {
  product: Product;
  shop: Umkm;
  village: Village | undefined;
}

interface BusinessListing {
  shop: Umkm;
  village: Village | undefined;
}

export function UmkmDiscoveryPage() {
  const { products, umkm, villages } = useDb();
  const [query, setQuery] = useState("");
  const [villageFilter, setVillageFilter] = useState("Semua");
  const [selected, setSelected] = useState<ProductListing | null>(null);

  const listings = useMemo(
    () =>
      products.flatMap((product) => {
        const shop = umkm.find((entry) => entry.id === product.umkmId);
        if (!shop) return [];
        return [
          {
            product,
            shop,
            village: villages.find((entry) => entry.id === shop.villageId),
          },
        ];
      }),
    [products, umkm, villages],
  );
  const businesses = useMemo(
    () =>
      umkm.map((shop) => ({
        shop,
        village: villages.find((entry) => entry.id === shop.villageId),
      })),
    [umkm, villages],
  );
  const businessDirectory = listings.length === 0;
  const normalizedQuery = query.trim().toLocaleLowerCase("id");
  const filteredBusinesses = useMemo(
    () =>
      businesses.filter(({ shop, village }) => {
        const matchesVillage = villageFilter === "Semua" || village?.id === villageFilter;
        const searchable = [
          shop.name,
          shop.category,
          shop.description,
          shop.owner,
          shop.address,
          village?.name,
          village?.district,
          village?.regency,
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase("id");
        return matchesVillage && (!normalizedQuery || searchable.includes(normalizedQuery));
      }),
    [businesses, normalizedQuery, villageFilter],
  );
  const villageOptions = useMemo(
    () =>
      Array.from(
        new Map(
          (businessDirectory
            ? businesses.map((business) => business.village)
            : listings.map((listing) => listing.village)
          )
            .filter((village): village is Village => Boolean(village))
            .map((village) => [village.id, village]),
        ).values(),
      ),
    [businessDirectory, businesses, listings],
  );
  const filtered = useMemo(() => {
    return listings.filter(({ product, shop, village }) => {
      const matchesVillage = villageFilter === "Semua" || village?.id === villageFilter;
      const searchable = [
        product.name,
        product.category,
        product.description,
        shop.name,
        shop.owner,
        village?.name,
        village?.district,
        village?.regency,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("id");
      return matchesVillage && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [listings, normalizedQuery, villageFilter]);
  const featured = filtered.reduce<ProductListing | null>(
    (best, listing) => (!best || listing.product.sold > best.product.sold ? listing : best),
    null,
  );
  const featuredBusiness = businessDirectory ? filteredBusinesses[0] : undefined;
  const resultCount = businessDirectory ? filteredBusinesses.length : filtered.length;

  const locationFor = ({ village, shop }: ProductListing) =>
    village
      ? `${village.name.replace(/^Desa\s+/i, "")}, ${formatRegencyName(village.regency)}`
      : shop.address;
  const businessLocationFor = ({ village, shop }: BusinessListing) =>
    village
      ? `${village.name.replace(/^Desa\s+/i, "")}, ${formatRegencyName(village.regency)}`
      : shop.address;

  return (
    <MainLayout>
      <div className="container-page space-y-8 py-8 md:space-y-12 md:py-12">
        <section className="space-y-5 md:space-y-7" aria-labelledby="umkm-heading">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-8">
            <div className="max-w-2xl">
              <p className="eyebrow mb-2 text-primary/80">
                {businessDirectory ? "Usaha warga desa" : "Karya &amp; produk desa"}
              </p>
              <h1
                id="umkm-heading"
                className="news-display text-balance text-[32px] font-medium leading-[1.12] tracking-[-0.02em] text-foreground md:text-5xl"
              >
                UMKM lokal yang layak dicoba
              </h1>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted-foreground md:mt-4 md:text-base">
                Dari kopi sangrai lereng gunung dan batik tulis pewarna alam hingga olahan pangan
                rumahan—langsung dari perajin dan petani desa.
              </p>
              <a
                href="#umkm-list"
                className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground shadow-sm transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:mt-4"
              >
                {businessDirectory ? "Semua UMKM" : "Semua produk"}{" "}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>
            <label className="relative flex w-full shrink-0 items-center md:max-w-[20rem]">
              <span className="sr-only">
                {businessDirectory ? "Cari UMKM" : "Cari produk UMKM"}
              </span>
              <Search
                className="pointer-events-none absolute left-4 size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari usaha, produk, atau desa..."
                className="h-11 w-full rounded-full border border-border bg-card pl-11 pr-4 text-xs text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 md:h-12 md:text-sm"
              />
            </label>
          </div>

          <div className="flex flex-col gap-3 border-t border-border/70 pt-4 md:flex-row md:flex-wrap md:items-center md:justify-between">
            <div
              className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1 md:flex-wrap"
              role="group"
              aria-label="Filter desa UMKM"
            >
              <VillageFilterChip
                label="Semua"
                selected={villageFilter === "Semua"}
                onClick={() => setVillageFilter("Semua")}
              />
              {villageOptions.map((village) => (
                <VillageFilterChip
                  key={village.id}
                  label={village.name}
                  selected={villageFilter === village.id}
                  onClick={() => setVillageFilter(village.id)}
                />
              ))}
            </div>
            <p className="text-xs tabular-nums text-muted-foreground" aria-live="polite">
              Menampilkan {resultCount} {businessDirectory ? "UMKM" : "produk"}
            </p>
          </div>
        </section>

        {featured && (
          <section aria-label="UMKM sorotan">
            <article className="grid overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-shadow hover:shadow-soft md:grid-cols-12 md:rounded-3xl">
              <button
                type="button"
                onClick={() => setSelected(featured)}
                aria-label={`Lihat produk ${featured.product.name}`}
                className="group relative block aspect-[4/3] overflow-hidden bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary md:col-span-7 md:aspect-auto md:min-h-[22rem]"
              >
                <Photo
                  src={featured.product.image}
                  alt={featured.product.name}
                  eager
                  className="img-zoom"
                />
                <span className="absolute left-4 top-4 rounded-full bg-black/60 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-md md:left-6 md:top-6">
                  Perajin pilihan
                </span>
              </button>
              <div className="flex flex-col justify-between gap-6 p-5 md:col-span-5 md:p-8 lg:p-10">
                <div>
                  <p className="eyebrow mb-2 text-primary/80">
                    {featured.village?.name ?? featured.product.category}
                  </p>
                  <h2 className="news-display text-2xl font-medium leading-tight text-foreground md:text-3xl">
                    {featured.product.name}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:mt-4 md:text-base">
                    {featured.product.description}
                  </p>
                </div>
                <div className="space-y-4 border-t border-border/70 pt-4">
                  <ProductMeta
                    location={locationFor(featured)}
                    seller={featured.shop.name}
                    price={rupiah(featured.product.price)}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => setSelected(featured)} className="min-h-10">
                      Lihat produk
                    </Button>
                    <Button asChild variant="outline" className="min-h-10">
                      <Link to="/umkm/$id" params={{ id: featured.shop.id }}>
                        Profil UMKM <ArrowUpRight aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          </section>
        )}

        {!featured && featuredBusiness && (
          <section aria-label="UMKM sorotan">
            <article className="grid overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-shadow hover:shadow-soft md:grid-cols-12 md:rounded-3xl">
              <Link
                to="/umkm/$id"
                params={{ id: featuredBusiness.shop.id }}
                aria-label={`Lihat profil ${featuredBusiness.shop.name}`}
                className="group relative block aspect-[4/3] overflow-hidden bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary md:col-span-7 md:aspect-auto md:min-h-[22rem]"
              >
                <Photo
                  src={featuredBusiness.shop.image}
                  alt={featuredBusiness.shop.name}
                  eager
                  className="img-zoom"
                />
                <span className="absolute left-4 top-4 rounded-full bg-black/60 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-md md:left-6 md:top-6">
                  UMKM lokal
                </span>
              </Link>
              <div className="flex flex-col justify-between gap-6 p-5 md:col-span-5 md:p-8 lg:p-10">
                <div>
                  <p className="eyebrow mb-2 text-primary/80">
                    {featuredBusiness.village?.name ?? featuredBusiness.shop.category}
                  </p>
                  <h2 className="news-display text-2xl font-medium leading-tight text-foreground md:text-3xl">
                    {featuredBusiness.shop.name}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:mt-4 md:text-base">
                    {featuredBusiness.shop.description}
                  </p>
                </div>
                <div className="space-y-4 border-t border-border/70 pt-4">
                  <BusinessMeta
                    location={businessLocationFor(featuredBusiness)}
                    owner={featuredBusiness.shop.owner}
                  />
                  <Button asChild className="min-h-10">
                    <Link to="/umkm/$id" params={{ id: featuredBusiness.shop.id }}>
                      Lihat profil UMKM <ArrowUpRight aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>
            </article>
          </section>
        )}

        <section
          id="umkm-list"
          aria-label={businessDirectory ? "Daftar UMKM" : "Daftar produk UMKM"}
          className="scroll-mt-24 space-y-4"
        >
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-primary/80">
                {businessDirectory ? "Usaha dari desa" : "Pilihan dari perajin lokal"}
              </p>
              <h2 className="news-display mt-1 text-xl font-medium text-foreground md:text-2xl">
                {businessDirectory ? "Semua UMKM" : "Semua produk"}
              </h2>
            </div>
            <span className="pb-0.5 text-xs tabular-nums text-muted-foreground">
              {resultCount} {businessDirectory ? "UMKM" : "produk"}
            </span>
          </div>

          {businessDirectory ? (
            filteredBusinesses.length ? (
              <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                {filteredBusinesses.map((listing) => (
                  <UmkmBusinessCard
                    key={listing.shop.id}
                    listing={listing}
                    location={businessLocationFor(listing)}
                  />
                ))}
              </div>
            ) : (
              <EmptyUmkmState
                title={businesses.length ? "Belum ada UMKM yang cocok" : "Belum ada UMKM tersedia"}
                onReset={() => {
                  setQuery("");
                  setVillageFilter("Semua");
                }}
              />
            )
          ) : filtered.length ? (
            <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {filtered.map((listing) => (
                <UmkmProductCard
                  key={listing.product.id}
                  listing={listing}
                  location={locationFor(listing)}
                  onOpen={() => setSelected(listing)}
                />
              ))}
            </div>
          ) : (
            <EmptyUmkmState
              title="Belum ada produk yang cocok"
              onReset={() => {
                setQuery("");
                setVillageFilter("Semua");
              }}
            />
          )}
        </section>
      </div>

      <UmkmProductDetails
        listing={selected}
        location={selected ? locationFor(selected) : ""}
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </MainLayout>
  );
}

function VillageFilterChip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
        selected
          ? "bg-primary text-primary-foreground"
          : "border border-border bg-card text-foreground hover:bg-secondary",
      )}
    >
      {label}
    </button>
  );
}

function ProductMeta({
  location,
  seller,
  price,
}: {
  location: string;
  seller: string;
  price: string;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Store className="size-4 shrink-0 text-primary" aria-hidden="true" />
          {seller}
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
          <Tag className="size-4 shrink-0 text-primary" aria-hidden="true" />
          {price}
        </span>
      </div>
      <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
        {location}
      </p>
    </>
  );
}

function BusinessMeta({ location, owner }: { location: string; owner: string }) {
  return (
    <div className="space-y-2 text-xs text-muted-foreground">
      <p className="inline-flex items-center gap-1.5">
        <Store className="size-4 shrink-0 text-primary" aria-hidden="true" />
        {owner}
      </p>
      <p className="inline-flex items-center gap-1.5">
        <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
        {location}
      </p>
    </div>
  );
}

function UmkmBusinessCard({ listing, location }: { listing: BusinessListing; location: string }) {
  const { shop, village } = listing;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-soft">
      <Link
        to="/umkm/$id"
        params={{ id: shop.id }}
        aria-label={`Lihat profil ${shop.name}`}
        className="relative block aspect-[4/3] overflow-hidden bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
      >
        <Photo src={shop.image} alt={shop.name} className="img-zoom" />
        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
          {village?.name ?? shop.category}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4 md:p-5">
        <div className="flex-1">
          <h3 className="news-display text-lg font-medium text-foreground md:text-xl">
            {shop.name}
          </h3>
          <p className="mt-1 text-xs font-medium text-primary">{shop.category}</p>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground md:text-sm">
            {shop.description}
          </p>
        </div>
        <BusinessMeta location={location} owner={shop.owner} />
        <Button asChild variant="outline" className="mt-1 w-full text-xs md:text-sm">
          <Link to="/umkm/$id" params={{ id: shop.id }}>
            Lihat profil
          </Link>
        </Button>
      </div>
    </article>
  );
}

function EmptyUmkmState({ title, onReset }: { title: string; onReset: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-secondary/60 px-5 py-10 text-center">
      <Store className="size-8 text-primary" aria-hidden="true" />
      <h3 className="font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground">Coba ubah kata kunci atau pilih desa lainnya.</p>
      <Button variant="outline" className="mt-2" onClick={onReset}>
        Tampilkan semua
      </Button>
    </div>
  );
}

function UmkmProductCard({
  listing,
  location,
  onOpen,
}: {
  listing: ProductListing;
  location: string;
  onOpen: () => void;
}) {
  const { product, village } = listing;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-soft">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Lihat produk ${product.name}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
      >
        <Photo src={product.image} alt={product.name} className="img-zoom" />
        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
          {village?.name ?? product.category}
        </span>
        {product.stock === 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-destructive px-2.5 py-1 text-[10px] font-semibold text-destructive-foreground">
            Habis
          </span>
        )}
      </button>
      <div className="flex flex-1 flex-col gap-3 p-4 md:p-5">
        <div className="flex-1">
          <h3 className="news-display text-lg font-medium text-foreground md:text-xl">
            {product.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground md:text-sm">
            {product.description}
          </p>
        </div>
        <ProductMeta location={location} seller={listing.shop.name} price={rupiah(product.price)} />
        <Button variant="outline" onClick={onOpen} className="mt-1 w-full text-xs md:text-sm">
          Lihat produk
        </Button>
      </div>
    </article>
  );
}

function UmkmProductDetails({
  listing,
  location,
  open,
  onOpenChange,
}: {
  listing: ProductListing | null;
  location: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { product, shop, village } = listing ?? {
    product: null,
    shop: null,
    village: undefined,
  };
  const phone = shop?.phone.replace(/\D/g, "").replace(/^0/, "");
  const whatsappUrl =
    product && shop && phone && phone.length >= 9 && phone.length <= 12
      ? `https://wa.me/62${phone}?text=${encodeURIComponent(`Halo ${shop.name}, saya tertarik dengan ${product.name}.`)}`
      : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-auto bottom-0 max-h-[90dvh] w-full max-w-2xl translate-y-0 gap-0 overflow-y-auto rounded-t-3xl p-0 sm:top-1/2 sm:bottom-auto sm:translate-y-[-50%] sm:rounded-2xl">
        {product && shop && (
          <>
            <div className="relative aspect-[16/9] overflow-hidden bg-muted">
              <Photo src={product.image} alt={product.name} className="absolute inset-0" />
            </div>
            <div className="space-y-4 p-5 md:space-y-5 md:p-8">
              <div className="flex items-center justify-between gap-3">
                <p className="eyebrow text-primary/80">{village?.name ?? product.category}</p>
                <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Store className="size-3.5" aria-hidden="true" />
                  {shop.name}
                </p>
              </div>
              <DialogTitle className="news-display text-2xl font-medium text-foreground md:text-3xl">
                {product.name}
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-muted-foreground md:text-base">
                {product.description}
              </DialogDescription>
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-secondary/70 p-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Asal desa
                  </p>
                  <p className="text-xs font-medium text-foreground md:text-sm">{location}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Harga
                  </p>
                  <p className="text-xs font-semibold text-foreground md:text-sm">
                    {rupiah(product.price)}
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {product.stock > 0 ? "Tersedia untuk dipesan" : "Stok sedang habis"}
              </p>
              <div className="flex flex-wrap justify-end gap-2 pt-1">
                <Button asChild variant="outline">
                  <Link to="/umkm/$id" params={{ id: shop.id }}>
                    Profil UMKM <ArrowUpRight aria-hidden="true" />
                  </Link>
                </Button>
                {whatsappUrl && (
                  <Button asChild disabled={product.stock === 0}>
                    <a href={whatsappUrl} target="_blank" rel="noreferrer">
                      <MessageCircle aria-hidden="true" /> Pesan via WhatsApp
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
