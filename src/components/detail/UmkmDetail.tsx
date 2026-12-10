import { Link } from "@tanstack/react-router";
import { CalendarDays, MapPin, MessageCircle, UserRound } from "lucide-react";
import { useState } from "react";
import { InfoRow, ProductCard } from "@/components/cards";
import { CategoryChips } from "@/components/common/FilterPanel";
import { Modal } from "@/components/common/Modal";
import { PageHero } from "@/components/common/PageHero";
import { Photo } from "@/components/common/Photo";
import { EmptyState } from "@/components/common/States";
import { MapComponent } from "@/components/maps/MapComponent";
import { Button } from "@/components/ui/button";
import { useDb } from "@/services/store";
import type { Product, Umkm } from "@/types";
import { rupiah } from "@/utils/format";
import { whatsappUrl } from "@/utils/whatsapp";

export function ProductDialog({
  product,
  shop,
  onClose,
}: {
  product: Product | null;
  shop?: Umkm | undefined;
  onClose: () => void;
}) {
  const wa =
    product && shop
      ? whatsappUrl(shop.whatsapp, `Halo ${shop.name}, saya tertarik dengan ${product.name}.`)
      : null;
  return (
    <Modal
      open={product !== null}
      onOpenChange={(o) => !o && onClose()}
      title={product?.name ?? ""}
      description={shop?.name ?? ""}
      size="lg"
    >
      {product && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="aspect-square overflow-hidden rounded-2xl bg-muted">
            <Photo src={product.image} alt={product.name} />
          </div>
          <div className="flex flex-col gap-3">
            <span className="w-fit rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
              {product.category}
            </span>
            <p className="text-3xl font-bold text-primary">{rupiah(product.price)}</p>
            <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-muted p-3">
                <dt className="text-xs text-muted-foreground">Stok</dt>
                <dd className="font-semibold">
                  {product.stock > 0 ? `${product.stock} unit` : "Habis"}
                </dd>
              </div>
              <div className="rounded-xl bg-muted p-3">
                <dt className="text-xs text-muted-foreground">Terjual</dt>
                <dd className="font-semibold">{product.sold.toLocaleString("id-ID")}</dd>
              </div>
            </dl>
            {wa && (
              <Button asChild size="lg" className="mt-auto" disabled={product.stock === 0}>
                <a href={wa} target="_blank" rel="noreferrer">
                  <MessageCircle /> Pesan via WhatsApp
                </a>
              </Button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

/** Business profile + product catalog, shared by the public site and the village portal. */
export function UmkmDetail({ item, portal }: { item: Umkm; portal?: string }) {
  const s = useDb();
  const village = s.villages.find((v) => v.id === item.villageId);
  const products = s.products.filter((p) => p.umkmId === item.id);
  const cats = Array.from(new Set(products.map((p) => p.category)));
  const [cat, setCat] = useState("");
  const [open, setOpen] = useState<Product | null>(null);
  const shown = cat ? products.filter((p) => p.category === cat) : products;
  const contactWhatsApp = whatsappUrl(item.whatsapp);
  const crumbs = portal
    ? [
        { label: village?.name ?? "Desa", href: `/desa/${portal}` },
        { label: "UMKM", href: `/desa/${portal}/umkm` },
        { label: item.name },
      ]
    : [{ label: "Beranda", href: "/" }, { label: "UMKM", href: "/umkm" }, { label: item.name }];

  return (
    <>
      <PageHero
        image={item.image}
        eyebrow={`${item.category} · ${village?.name ?? ""}`}
        title={item.name}
        description={item.description}
        crumbs={crumbs}
      />
      <div className="container-page grid gap-12 py-14 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="display text-4xl">Katalog produk</h2>
            <p className="text-sm text-muted-foreground">{shown.length} produk</p>
          </div>
          {cats.length > 1 && (
            <div className="mb-6">
              <CategoryChips options={cats} value={cat} onChange={setCat} />
            </div>
          )}
          {shown.length === 0 ? (
            <EmptyState
              title="Belum ada produk"
              description="Pelaku usaha belum menambahkan produk ke katalog."
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {shown.map((p) => (
                <ProductCard key={p.id} item={p} onOpen={setOpen} />
              ))}
            </div>
          )}
        </div>
        <aside>
          <div className="sticky top-24 space-y-5 rounded-3xl border border-border bg-card p-6 shadow-soft">
            <InfoRow icon={UserRound} label="Pemilik" value={item.owner} />
            <InfoRow icon={CalendarDays} label="Berdiri sejak" value={String(item.since)} />
            <InfoRow icon={MapPin} label="Alamat" value={item.address} />
            <InfoRow
              icon={MessageCircle}
              label="WhatsApp"
              value={item.whatsapp || "Belum dicantumkan"}
            />
            {contactWhatsApp && (
              <Button asChild size="lg" className="w-full">
                <a href={contactWhatsApp} target="_blank" rel="noreferrer">
                  <MessageCircle /> Hubungi via WhatsApp
                </a>
              </Button>
            )}
            {village && !portal && (
              <Button asChild variant="outline" size="lg" className="w-full">
                <Link to="/desa/$slug" params={{ slug: village.slug }}>
                  Kunjungi portal {village.name}
                </Link>
              </Button>
            )}
            <MapComponent
              markers={[
                {
                  id: item.id,
                  lat: item.lat,
                  lng: item.lng,
                  title: item.name,
                  subtitle: item.address,
                },
              ]}
              zoom={14}
              className="h-56"
            />
          </div>
        </aside>
      </div>
      <ProductDialog product={open} shop={item} onClose={() => setOpen(null)} />
    </>
  );
}
