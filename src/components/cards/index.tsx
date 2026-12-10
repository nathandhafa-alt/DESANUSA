import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarDays, Clock, Handshake, MapPin, Store, Ticket } from "lucide-react";
import { Photo } from "@/components/common/Photo";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useVillage } from "@/hooks/use-data";
import { cn } from "@/lib/utils";
import type { News, Opportunity, Potential, Product, Tourism, Umkm, Village } from "@/types";
import { formatRegencyName, rupiah, tanggal } from "@/utils/format";

const cardBase =
  "group block overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition duration-500 hover:-translate-y-1 hover:shadow-elevated";
const chip = "glass rounded-full px-3 py-1 text-xs font-semibold text-on-image";

export function VillageCard({
  village,
  layout = "grid",
  index,
}: {
  village: Village;
  layout?: "grid" | "list";
  index?: number;
}) {
  if (layout === "list") {
    return (
      <Link
        to="/desa/$slug"
        params={{ slug: village.slug }}
        className={cn(cardBase, "flex flex-col sm:flex-row")}
      >
        <div className="relative aspect-[16/10] overflow-hidden sm:aspect-auto sm:w-72 sm:shrink-0">
          <Photo src={village.image} alt={village.name} className="img-zoom" />
        </div>
        <div className="flex flex-1 flex-col justify-center gap-3 p-6">
          <p className="eyebrow text-sage">
            {formatRegencyName(village.regency)} · Kec. {village.district}
          </p>
          <h3 className="display text-3xl text-foreground">{village.name}</h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {village.description}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {village.connected && (
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                Terhubung
              </span>
            )}
            {village.categories.map((c) => (
              <span
                key={c}
                className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground"
              >
                {c}
              </span>
            ))}
            <span className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-primary">
              Jelajahi <ArrowUpRight className="size-4" />
            </span>
          </div>
        </div>
      </Link>
    );
  }
  return (
    <Link
      to="/desa/$slug"
      params={{ slug: village.slug }}
      className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-muted shadow-soft transition duration-500 hover:-translate-y-1 hover:shadow-elevated"
    >
      <Photo src={village.image} alt={village.name} className="img-zoom" />
      <div className="scrim-bottom absolute inset-0" />
      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
        <div className="flex flex-wrap gap-2">
          <span className={chip}>
            <MapPin className="mr-1 inline size-3" />
            {formatRegencyName(village.regency)}
          </span>
          {village.connected && <span className={chip}>Admin terhubung</span>}
        </div>
        {index !== undefined && (
          <span className="text-sm font-semibold text-on-image/80">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 p-6 text-on-image">
        <h3 className="display text-3xl">{village.name}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-on-image/80">{village.tagline}</p>
        <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">
          Jelajahi desa
          <span className="flex size-8 items-center justify-center rounded-full bg-on-image text-scrim transition group-hover:bg-gold">
            <ArrowUpRight className="size-4" />
          </span>
        </span>
      </div>
    </Link>
  );
}

/** `portal` = village slug when the card is shown inside a village portal (keeps the visitor in the dark portal). */
export function TourismCard({ item, portal }: { item: Tourism; portal?: string }) {
  const village = useVillage(item.villageId);
  const body = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden">
        <Photo src={item.image} alt={item.name} className="img-zoom" />
        <span className={cn(chip, "absolute left-4 top-4")}>{item.category}</span>
      </div>
      <div className="space-y-3 p-5">
        <h3 className="display text-2xl text-foreground">{item.name}</h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {item.description}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" />
            {village?.name}, {village?.regency}
          </span>
          <span className="inline-flex items-center gap-1">
            <Ticket className="size-3.5" />
            {item.ticket}
          </span>
        </div>
      </div>
    </>
  );
  return portal ? (
    <Link to="/desa/$slug/wisata/$id" params={{ slug: portal, id: item.id }} className={cardBase}>
      {body}
    </Link>
  ) : (
    <Link to="/wisata/$id" params={{ id: item.id }} className={cardBase}>
      {body}
    </Link>
  );
}

export function UmkmCard({ item, portal }: { item: Umkm; portal?: string }) {
  const village = useVillage(item.villageId);
  const body = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden">
        <Photo src={item.image} alt={item.name} className="img-zoom" />
        <span className={cn(chip, "absolute left-4 top-4")}>{item.category}</span>
      </div>
      <div className="space-y-2 p-5">
        <h3 className="text-lg font-semibold text-foreground">{item.name}</h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
        <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Store className="size-3.5" />
          {village?.name}, {village ? formatRegencyName(village.regency) : ""}
        </p>
      </div>
    </>
  );
  return portal ? (
    <Link to="/desa/$slug/umkm/$id" params={{ slug: portal, id: item.id }} className={cardBase}>
      {body}
    </Link>
  ) : (
    <Link to="/umkm/$id" params={{ id: item.id }} className={cardBase}>
      {body}
    </Link>
  );
}

export function ProductCard({
  item,
  onOpen,
  seller,
}: {
  item: Product;
  onOpen?: (p: Product) => void;
  seller?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen?.(item)}
      className={cn(cardBase, "w-full text-left")}
    >
      <div className="relative aspect-square overflow-hidden">
        <Photo src={item.image} alt={item.name} className="img-zoom" />
        {item.stock === 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-destructive px-2.5 py-1 text-xs font-semibold text-destructive-foreground">
            Habis
          </span>
        )}
      </div>
      <div className="space-y-1 p-4">
        <p className="text-xs text-muted-foreground">{seller ?? item.category}</p>
        <h3 className="line-clamp-1 font-semibold text-foreground">{item.name}</h3>
        <p className="font-bold text-primary">{rupiah(item.price)}</p>
      </div>
    </button>
  );
}

export function InvestmentCard({ item, portal }: { item: Opportunity; portal?: string }) {
  const village = useVillage(item.villageId);
  const body = (
    <>
      <div className="relative aspect-[16/10] overflow-hidden sm:aspect-auto sm:w-56 sm:shrink-0">
        <Photo src={item.image} alt={item.title} className="img-zoom" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
            {item.category}
          </span>
          {item.status === "Ditutup" ? (
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
              Sudah Bermitra
            </span>
          ) : (
            <StatusBadge status={item.status} />
          )}
        </div>
        <h3 className="display text-2xl text-foreground">{item.title}</h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {item.description}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" />
            {village?.name}, {village ? formatRegencyName(village.regency) : ""}
          </span>
          <span className="inline-flex items-center gap-1">
            <Handshake className="size-3.5" />
            {item.cooperation}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-primary">
            {item.status === "Ditutup" ? "Lihat kemitraan" : "Lihat peluang"}{" "}
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>
    </>
  );
  const cls = cn(cardBase, "flex flex-col sm:flex-row");
  return portal ? (
    <Link to="/desa/$slug/investasi/$id" params={{ slug: portal, id: item.id }} className={cls}>
      {body}
    </Link>
  ) : (
    <Link to="/investasi/$id" params={{ id: item.id }} className={cls}>
      {body}
    </Link>
  );
}

export function NewsCard({
  item,
  portal,
  large,
}: {
  item: News;
  portal?: string;
  large?: boolean;
}) {
  const village = useVillage(item.villageId);
  const body = (
    <>
      <div
        className={cn(
          "relative overflow-hidden rounded-3xl bg-muted",
          large ? "aspect-[16/10]" : "aspect-[4/3]",
        )}
      >
        <Photo src={item.image} alt={item.title} className="img-zoom" />
        <span className={cn(chip, "absolute left-4 top-4")}>{item.category}</span>
      </div>
      <div className="mt-4 space-y-2">
        <p className="flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3.5" />
            {tanggal(item.date)}
          </span>
          <span>{village?.name}</span>
        </p>
        <h3
          className={cn(
            "display text-foreground transition group-hover:text-primary",
            large ? "text-3xl md:text-4xl" : "text-2xl",
          )}
        >
          {item.title}
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{item.excerpt}</p>
      </div>
    </>
  );
  return portal ? (
    <Link
      to="/desa/$slug/berita/$id"
      params={{ slug: portal, id: item.id }}
      className="group block"
    >
      {body}
    </Link>
  ) : (
    <Link to="/berita/$id" params={{ id: item.id }} className="group block">
      {body}
    </Link>
  );
}

export function PotentialCard({ item, showVillage }: { item: Potential; showVillage?: boolean }) {
  const village = useVillage(item.villageId);
  if (!village) return null;
  return (
    <Link
      to="/desa/$slug/potensi/$id"
      params={{ slug: village.slug, id: item.id }}
      className={cardBase}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <Photo src={item.image} alt={item.title} className="img-zoom" />
        <span className={cn(chip, "absolute left-4 top-4")}>{item.category}</span>
      </div>
      <div className="space-y-2 p-5">
        <h3 className="display text-2xl text-foreground">{item.title}</h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {item.description}
        </p>
        <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3.5" />
          {showVillage ? `${village.name}, Kab. ${village.regency}` : item.location}
        </p>
      </div>
    </Link>
  );
}

export function InfoRow({
  icon: Icon = Clock,
  label,
  value,
}: {
  icon?: typeof Clock;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
        <Icon className="size-5" />
      </span>
      <div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}
