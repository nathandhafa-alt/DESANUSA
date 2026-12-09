import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Handshake,
  Landmark,
  Leaf,
  MapPinned,
  Mountain,
  Search,
  ShoppingBasket,
  Sprout,
  Store,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { InvestmentCard, NewsCard, ProductCard, TourismCard, UmkmCard } from "@/components/cards";
import { Photo } from "@/components/common/Photo";
import { Reveal } from "@/components/common/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { HoverSwapText } from "@/components/common/HoverSwapText";
import { ProductDialog } from "@/components/detail/UmkmDetail";
import { FeaturedVillages } from "@/components/public/FeaturedVillages";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/layouts/MainLayout";
import { useDb } from "@/services/store";
import type { Product } from "@/types";
import { angka } from "@/utils/format";

// No og:image here: hosting injects the project's social preview for the home route.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DESANUSA — Temukan Potensi Desa Jawa Tengah" },
      {
        name: "description",
        content:
          "Jelajahi desa, wisata, UMKM, dan peluang kemitraan di Jawa Tengah dalam satu platform desa cerdas.",
      },
      { property: "og:title", content: "DESANUSA — Temukan Potensi Desa Jawa Tengah" },
      {
        property: "og:description",
        content:
          "Jelajahi desa, wisata, UMKM, dan peluang kemitraan di Jawa Tengah dalam satu platform desa cerdas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const CATEGORIES = [
  { label: "Alam", text: "Gunung, air terjun, telaga", icon: Mountain, to: "/wisata" },
  { label: "Budaya", text: "Tradisi dan kesenian desa", icon: Landmark, to: "/berita" },
  { label: "Pertanian", text: "Kebun, sawah, peternakan", icon: Sprout, to: "/potensi" },
  { label: "Wisata", text: "Destinasi dan homestay", icon: MapPinned, to: "/wisata" },
  { label: "Produk Lokal", text: "Karya dan olahan UMKM", icon: ShoppingBasket, to: "/umkm" },
  { label: "Ekonomi Desa", text: "Peluang dan kemitraan", icon: TrendingUp, to: "/investasi" },
] as const;

function Index() {
  const s = useDb();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [product, setProduct] = useState<Product | null>(null);

  const publishedVillages = s.villages;
  const potentials = s.potentials.slice(0, 3);
  const tourism = s.tourism.slice(0, 3);
  const businesses = s.umkm.slice(0, 4);
  const products = [...s.products].sort((a, b) => b.sold - a.sold).slice(0, 4);
  const opportunities = s.opportunities.filter((o) => o.status === "Terbuka").slice(0, 3);
  const news = [...s.news].sort((a, b) => b.date.localeCompare(a.date));
  const lead = news.find((n) => n.featured) ?? news[0];
  const stats = [
    { label: "Desa terhubung", value: s.villages.length, icon: Leaf },
    { label: "Destinasi wisata", value: s.tourism.length, icon: Mountain },
    { label: "UMKM terdaftar", value: s.umkm.length, icon: Store },
    {
      label: "Peluang pengembangan",
      value: s.opportunities.filter((o) => o.status !== "Ditutup").length,
      icon: Handshake,
    },
  ];
  const villageOf = (id: string) => s.villages.find((v) => v.id === id);

  return (
    <MainLayout overlay>
      {/* 1. Hero */}
      <section className="m-0 p-0">
        <div className="relative m-0 flex min-h-screen w-full items-center justify-center overflow-hidden">
          <motion.div
            className="pointer-events-none absolute inset-0"
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.8, ease: "easeOut" }}
          >
            <Photo
              src="hero-jateng"
              alt="Panorama sawah berundak dan gunung berapi di Jawa Tengah saat matahari terbit"
              eager
            />
          </motion.div>
          <div className="scrim-hero pointer-events-none absolute inset-0" />

          {/* Centered container with mx-auto and text-center */}
          <div className="container-page relative py-28 text-center text-on-image xl:py-24">
            <motion.div
              initial={{ opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2 }}
            >
              <p className="eyebrow mx-auto mb-5 text-gold">Smart Village · Jawa Tengah</p>
              <h1 className="display mx-auto max-w-5xl text-[13vw] leading-[0.95] sm:text-7xl lg:text-8xl xl:text-9xl">
                Discover the Potential of <em className="text-gold">Central Java.</em>
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lg text-on-image/85 md:text-xl">
                <HoverSwapText
                  defaultText="ꦢꦶꦱ꧀ꦕꦺꦴꦮꦼꦂ ꦥꦺꦴꦠꦺꦤ꧀ꦱꦶꦭ꧀꧉ ꦕꦺꦴꦤꦺꦏ꧀ꦠ꧀ ꦎꦥꦺꦂꦠꦸꦤꦶꦠꦶꦱ꧀꧉ ꦢꦶꦮꦺꦭꦺꦴꦥ꧀ ꦮꦶꦭꦺꦗꦺꦱ꧀꧉"
                  hoverText="Discover Potential. Connect Opportunities. Develop Villages."
                  className="mx-auto w-full text-center"
                />
              </p>
            </motion.div>
            <motion.div
              className="relative z-10 mt-9 flex flex-col items-center justify-center gap-4 lg:flex-row"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              <form
                className="glass flex w-full max-w-xl items-center gap-2 rounded-full p-1.5 pl-5"
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  const term = q.trim();
                  void navigate({ to: "/desa", search: term ? { q: term } : {} });
                }}
              >
                <Search className="size-5 shrink-0" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Cari desa, destinasi, atau UMKM…"
                  aria-label="Cari desa, destinasi, atau UMKM"
                  className="h-11 min-w-0 flex-1 bg-transparent text-base text-on-image outline-none placeholder:text-on-image/70"
                />
                <Button type="submit" variant="hero" size="lg">
                  Cari
                </Button>
              </form>
              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild variant="gold" size="xl">
                  <Link to="/desa">
                    Jelajahi Desa <ArrowRight />
                  </Link>
                </Button>

                <Button asChild variant="glass" size="xl">
                  <Link to="/gabung-desa">Ajukan Desa</Link>
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Statistics */}
      <section className="container-page py-14 md:py-20">
        <div className="grid grid-cols-2 gap-y-10 border-y border-border py-10 lg:grid-cols-4">
          {stats.map((st, i) => (
            <Reveal
              key={st.label}
              delay={i * 0.08}
              className="px-2 text-center lg:border-l lg:border-border lg:first:border-l-0"
            >
              <st.icon className="mx-auto mb-3 size-6 text-sage" />
              <p className="display text-5xl text-primary md:text-6xl">{angka(st.value)}</p>
              <p className="mt-2 text-sm text-muted-foreground">{st.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 3. Featured villages */}
      <FeaturedVillages villages={publishedVillages} />

      {/* 4. Categories */}
      <section className="bg-card py-20">
        <div className="container-page">
          <SectionHeading eyebrow="Jelajah menurut minat" title="Mulai dari yang Anda cari" />
          <div className="no-scrollbar -mx-5 flex gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:px-0 lg:grid-cols-6">
            {CATEGORIES.map((c, i) => (
              <Reveal key={c.label} delay={i * 0.05} className="w-44 shrink-0 md:w-auto">
                <Link
                  to={c.to}
                  className="group flex h-full flex-col gap-8 rounded-3xl border border-border bg-background p-5 transition duration-500 hover:-translate-y-1 hover:border-primary hover:shadow-soft"
                >
                  <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                    <c.icon className="size-5" />
                  </span>
                  <span>
                    <span className="display block text-2xl text-foreground">{c.label}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{c.text}</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Local potential — editorial */}
      <section className="container-page py-20">
        <SectionHeading
          eyebrow="Potensi lokal"
          title="Kekayaan yang tumbuh dari desa"
          action={
            <Button asChild variant="outline" size="lg">
              <Link to="/potensi">
                Lihat semua potensi <ArrowUpRight />
              </Link>
            </Button>
          }
        />
        <div className="grid gap-5 lg:grid-cols-12">
          {potentials.map((p, i) => {
            const v = villageOf(p.villageId);
            if (!v) return null;
            return (
              <Reveal
                key={p.id}
                delay={i * 0.08}
                className={i === 0 ? "lg:col-span-7 lg:row-span-2" : "lg:col-span-5"}
              >
                <Link
                  to="/desa/$slug/potensi/$id"
                  params={{ slug: v.slug, id: p.id }}
                  className={`group relative block overflow-hidden rounded-3xl bg-muted ${i === 0 ? "aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[36rem]" : "aspect-[16/10]"}`}
                >
                  <Photo src={p.image} alt={p.title} className="img-zoom" />
                  <div className="scrim-bottom absolute inset-0" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-on-image md:p-8">
                    <p className="eyebrow mb-3 text-gold">
                      {p.category} · {v.name}
                    </p>
                    <h3 className={`display ${i === 0 ? "text-4xl md:text-5xl" : "text-3xl"}`}>
                      {p.title}
                    </h3>
                    {i === 0 && <p className="mt-3 max-w-lg text-on-image/80">{p.description}</p>}
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 6. Featured tourism */}
      <section className="container-page pb-20">
        <SectionHeading
          eyebrow="Wisata unggulan"
          title="Destinasi yang layak dituju"
          action={
            <Button asChild variant="outline" size="lg">
              <Link to="/wisata">
                Semua wisata <ArrowUpRight />
              </Link>
            </Button>
          }
        />
        <div className="grid gap-6 md:grid-cols-3">
          {tourism.map((t, i) => (
            <Reveal key={t.id} delay={i * 0.08}>
              <TourismCard item={t} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* 7. UMKM showcase */}
      <section className="bg-secondary/60 py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Etalase UMKM"
            title="Karya tangan warga desa"
            description="Produk asli desa, langsung dari pelaku usahanya."
            action={
              <Button asChild size="lg">
                <Link to="/umkm">
                  Jelajahi UMKM <ArrowUpRight />
                </Link>
              </Button>
            }
          />
          {businesses.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {businesses.map((business, i) => (
                <Reveal key={business.id} delay={i * 0.06}>
                  <UmkmCard item={business} />
                </Reveal>
              ))}
            </div>
          )}
          {products.length > 0 && (
            <div className={businesses.length > 0 ? "mt-10" : ""}>
              <h3 className="mb-4 text-lg font-semibold text-foreground">Produk pilihan</h3>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {products.map((p, i) => {
                  const shop = s.umkm.find((u) => u.id === p.umkmId);
                  return (
                    <Reveal key={p.id} delay={i * 0.06}>
                      <ProductCard
                        item={p}
                        onOpen={setProduct}
                        seller={`${shop?.name ?? ""} · ${villageOf(shop?.villageId ?? "")?.name ?? ""}`}
                      />
                    </Reveal>
                  );
                })}
              </div>
            </div>
          )}
          {businesses.length === 0 && products.length === 0 && (
            <p className="rounded-2xl border border-border bg-background/70 px-5 py-8 text-center text-sm text-muted-foreground">
              Belum ada UMKM atau produk yang diterbitkan.
            </p>
          )}
        </div>
      </section>

      {/* 8. Investment */}
      <section className="container-page py-20">
        <SectionHeading
          eyebrow="Investasi & kemitraan"
          title="Peluang untuk tumbuh bersama desa"
          description="DESANUSA memfasilitasi penemuan peluang dan alur kemitraan — bukan otorisasi investasi secara hukum."
          action={
            <Button asChild variant="outline" size="lg">
              <Link to="/investasi">
                Semua peluang <ArrowUpRight />
              </Link>
            </Button>
          }
        />
        <div className="grid gap-5">
          {opportunities.map((o, i) => (
            <Reveal key={o.id} delay={i * 0.06}>
              <InvestmentCard item={o} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* 9. Stories & news */}
      <section className="container-page pb-20">
        <SectionHeading
          eyebrow="Cerita & kabar"
          title="Kabar dari desa"
          action={
            <Button asChild variant="outline" size="lg">
              <Link to="/berita">
                Semua berita <ArrowUpRight />
              </Link>
            </Button>
          }
        />
        {news.length > 0 ? (
          <div className="grid gap-10 lg:grid-cols-2">
            {lead && (
              <Reveal>
                <NewsCard item={lead} large />
              </Reveal>
            )}
            <div className="grid gap-8 sm:grid-cols-2">
              {news
                .filter((n) => n.id !== lead?.id)
                .slice(0, 2)
                .map((n, i) => (
                  <Reveal key={n.id} delay={i * 0.08}>
                    <NewsCard item={n} />
                  </Reveal>
                ))}
            </div>
          </div>
        ) : (
          <p
            role="status"
            className="rounded-2xl border border-border bg-card px-5 py-8 text-center text-sm text-muted-foreground"
          >
            Berita desa yang sudah disetujui Super Admin akan tampil di sini.
          </p>
        )}
      </section>

      {/* 10. CTA */}
      <section className="p-2 md:p-3">
        <div className="relative overflow-hidden rounded-[2rem]">
          <div className="absolute inset-0">
            <Photo src="kemuning" alt="" />
          </div>
          <div className="absolute inset-0 bg-scrim/65" />
          <Reveal className="container-page relative py-24 text-center text-on-image md:py-32">
            <p className="eyebrow mb-5 text-gold">Bergabung</p>
            <h2 className="display mx-auto max-w-4xl text-5xl md:text-7xl">
              Mari Bangun Desa Bersama
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-on-image/85">
              Warga, pelaku usaha, mitra, dan pemerintah daerah — semua punya peran di DESANUSA.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Button asChild variant="gold" size="xl">
                <Link to="/desa">Jelajahi Desa</Link>
              </Button>
              <Button asChild variant="glass" size="xl">
                <Link to="/pilih-akun">Jadi Mitra</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      <ProductDialog
        product={product}
        shop={s.umkm.find((u) => u.id === product?.umkmId)}
        onClose={() => setProduct(null)}
      />
    </MainLayout>
  );
}
