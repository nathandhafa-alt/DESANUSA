import { Link } from "@tanstack/react-router";
import { Accessibility, Check, Clock, MapPin, Ticket } from "lucide-react";
import { InfoRow, TourismCard, UmkmCard } from "@/components/cards";
import { ImageGallery } from "@/components/common/ImageGallery";
import { PageHero } from "@/components/common/PageHero";
import { Reveal } from "@/components/common/Reveal";
import { MapComponent } from "@/components/maps/MapComponent";
import { Button } from "@/components/ui/button";
import { useDb } from "@/services/store";
import type { Tourism } from "@/types";

/** Destination detail shared by the public site and the village portal (`portal` = village slug). */
export function TourismDetail({ item, portal }: { item: Tourism; portal?: string }) {
  const s = useDb();
  const village = s.villages.find((v) => v.id === item.villageId);
  const nearby = s.tourism.filter((t) => t.villageId === item.villageId && t.id !== item.id).slice(0, 3);
  const shops = s.umkm.filter((u) => u.villageId === item.villageId).slice(0, 3);
  const cardPortal = portal ? { portal } : {};
  const crumbs = portal
    ? [{ label: village?.name ?? "Desa", href: `/desa/${portal}` }, { label: "Wisata", href: `/desa/${portal}/wisata` }, { label: item.name }]
    : [{ label: "Beranda", href: "/" }, { label: "Wisata", href: "/wisata" }, { label: item.name }];

  return (
    <>
      <PageHero image={item.image} eyebrow={`${item.category} · ${village?.name ?? ""}`} title={item.name} crumbs={crumbs} tall />
      <div className="container-page grid gap-12 py-14 lg:grid-cols-3">
        <div className="space-y-12 lg:col-span-2">
          <Reveal>
            <p className="text-xl leading-relaxed text-foreground md:text-2xl">{item.description}</p>
          </Reveal>
          <Reveal>
            <h2 className="display mb-5 text-3xl">Galeri</h2>
            <ImageGallery images={item.gallery} />
          </Reveal>
          <Reveal>
            <h2 className="display mb-5 text-3xl">Fasilitas</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {item.facilities.map((f) => (
                <li key={f} className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm">
                  <Check className="size-4 text-gold" /> {f}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal>
            <h2 className="display mb-5 text-3xl">Aksesibilitas</h2>
            <div className="flex gap-4 rounded-2xl border border-border bg-card p-5">
              <Accessibility className="size-6 shrink-0 text-gold" />
              <p className="text-sm leading-relaxed text-muted-foreground">{item.accessibility}</p>
            </div>
          </Reveal>
          <Reveal>
            <h2 className="display mb-5 text-3xl">Lokasi</h2>
            <MapComponent markers={[{ id: item.id, lat: item.lat, lng: item.lng, title: item.name, subtitle: village?.name ?? "" }]} zoom={14} className="h-96" />
          </Reveal>
        </div>
        <aside className="lg:col-span-1">
          <div className="sticky top-24 space-y-5 rounded-3xl border border-border bg-card p-6 shadow-soft">
            <InfoRow icon={Clock} label="Jam buka" value={item.hours} />
            <InfoRow icon={Ticket} label="Tiket" value={item.ticket} />
            <InfoRow icon={MapPin} label="Lokasi" value={`${village?.name ?? ""}, Kec. ${village?.district ?? ""}, Kab. ${village?.regency ?? ""}`} />
            <Button asChild className="w-full" size="lg">
              <a href={`https://www.openstreetmap.org/?mlat=${item.lat}&mlon=${item.lng}#map=15/${item.lat}/${item.lng}`} target="_blank" rel="noreferrer">Buka petunjuk arah</a>
            </Button>
            {village && !portal && (
              <Button asChild variant="outline" className="w-full" size="lg">
                <Link to="/desa/$slug" params={{ slug: village.slug }}>Kunjungi portal {village.name}</Link>
              </Button>
            )}
          </div>
        </aside>
      </div>
      {nearby.length > 0 && (
        <section className="container-page border-t border-border py-14">
          <h2 className="display mb-8 text-4xl">Destinasi terdekat</h2>
          <div className="grid gap-6 md:grid-cols-3">{nearby.map((t) => <TourismCard key={t.id} item={t} {...cardPortal} />)}</div>
        </section>
      )}
      {shops.length > 0 && (
        <section className="container-page border-t border-border py-14">
          <h2 className="display mb-8 text-4xl">Rekomendasi UMKM lokal</h2>
          <div className="grid gap-6 md:grid-cols-3">{shops.map((u) => <UmkmCard key={u.id} item={u} {...cardPortal} />)}</div>
        </section>
      )}
    </>
  );
}
