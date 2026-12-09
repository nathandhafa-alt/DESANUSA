import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { useState } from "react";
import { Photo } from "@/components/common/Photo";
import { cn } from "@/lib/utils";
import type { News, Village } from "@/types";
import { tanggal } from "@/utils/format";

export function FeaturedNewsSection({
  items,
  villages,
}: {
  items: News[];
  villages: Pick<Village, "id" | "name">[];
}) {
  const [activeBackground, setActiveBackground] = useState<number | null>(null);
  const villageNames = new Map(villages.map((village) => [village.id, village.name]));
  const [lead, ...related] = items.slice(0, 3);

  return (
    <section
      aria-label="Kabar Desa"
      onPointerLeave={() => setActiveBackground(null)}
      className="relative isolate overflow-hidden bg-[#f9f8f6]"
    >
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        {items.slice(0, 3).map((item, index) => (
          <div
            key={item.id}
            data-news-background={index}
            className={cn(
              "absolute -inset-7 h-[calc(100%+3.5rem)] w-[calc(100%+3.5rem)] max-w-none scale-[1.06] object-cover blur-[22px] saturate-[1.15] brightness-[1.04] transition-opacity duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
              activeBackground === index ? "opacity-100" : "opacity-0",
            )}
          >
            <Photo src={item.image} alt="" eager={index === 0} />
          </div>
        ))}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(249, 248, 246, 0.48) 0%, rgba(249, 248, 246, 0.76) 70%, rgba(249, 248, 246, 0.92) 100%)",
          }}
        />
      </div>

      <div className="container-page relative z-10 py-8 md:py-14">
        <header className="mb-5 flex flex-col gap-5 lg:mb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#6f623d] lg:mb-2 lg:text-[11px]">
              Kabar Desa
            </p>
            <h2 className="news-display mb-2 text-[30px] font-medium leading-[1.1] tracking-[-0.02em] text-[#141414] lg:mb-2.5 lg:text-[46px] lg:leading-[1.08]">
              Berita &amp; kisah dari lapangan
            </h2>
            <p className="max-w-[52ch] text-[13px] leading-[1.5] text-[#4a4945] lg:text-[15px] lg:leading-[1.55]">
              Pembaruan terkini seputar panen raya, agenda budaya, dan geliat ekonomi warga di tiap
              desa binaan.
            </p>
          </div>
          <Link
            to="/berita"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-black/15 bg-white px-3.5 py-2 text-xs font-medium text-[#141414] shadow-[0_3px_10px_rgba(0,0,0,0.04)] transition hover:-translate-y-px hover:border-black/35 lg:px-5 lg:py-[11px] lg:text-[13.5px]"
          >
            Semua berita <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </header>

        {lead ? (
          <div className="grid gap-3.5 lg:grid-cols-[1.15fr_1fr] lg:gap-6">
            <LeadNewsCard
              item={lead}
              villageName={villageNames.get(lead.villageId)}
              onFocus={() => setActiveBackground(0)}
              onPointerEnter={() => setActiveBackground(0)}
            />
            {related.length > 0 && (
              <div className="grid content-stretch gap-3.5 lg:gap-6">
                {related.map((item, index) => (
                  <CompactNewsCard
                    key={item.id}
                    item={item}
                    onFocus={() => setActiveBackground(index + 1)}
                    onPointerEnter={() => setActiveBackground(index + 1)}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <p
            role="status"
            className="rounded-2xl border border-black/10 bg-white/80 px-5 py-8 text-center text-sm text-[#555450]"
          >
            Berita desa yang sudah disetujui Super Admin akan tampil di sini.
          </p>
        )}
      </div>
    </section>
  );
}

function LeadNewsCard({
  item,
  villageName,
  onFocus,
  onPointerEnter,
}: {
  item: News;
  villageName: string | undefined;
  onFocus: () => void;
  onPointerEnter: () => void;
}) {
  return (
    <Link
      to="/berita/$id"
      params={{ id: item.id }}
      aria-label={`Baca selengkapnya: ${item.title}`}
      onFocus={onFocus}
      onPointerEnter={onPointerEnter}
      className="group flex flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_12px_32px_rgba(20,20,18,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(20,20,18,0.09)] lg:rounded-[18px]"
    >
      <div className="h-[186px] overflow-hidden lg:h-[290px]">
        <Photo
          src={item.image}
          alt={item.title}
          className="transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col justify-between gap-5 px-[18px] py-4 lg:px-[26px] lg:py-6">
        <div>
          <NewsMeta item={item} villageName={villageName} />
          <h3 className="news-display mb-2 text-[22px] font-medium leading-[1.18] tracking-[-0.015em] text-[#141414] transition-colors group-hover:text-[#6f623d] lg:mb-2.5 lg:text-[28px]">
            {item.title}
          </h3>
          <p className="mb-3.5 text-[13px] leading-[1.52] text-[#555450] lg:mb-5 lg:text-sm lg:leading-[1.58]">
            {item.excerpt}
          </p>
        </div>
        <ReadMore label="Baca selengkapnya" />
      </div>
    </Link>
  );
}

function CompactNewsCard({
  item,
  onFocus,
  onPointerEnter,
}: {
  item: News;
  onFocus: () => void;
  onPointerEnter: () => void;
}) {
  return (
    <Link
      to="/berita/$id"
      params={{ id: item.id }}
      aria-label={`Baca berita: ${item.title}`}
      onFocus={onFocus}
      onPointerEnter={onPointerEnter}
      className="group grid min-h-[112px] grid-cols-[104px_minmax(0,1fr)] overflow-hidden rounded-[14px] border border-black/[0.08] bg-white shadow-[0_8px_22px_rgba(20,20,18,0.04)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(20,20,18,0.08)] lg:min-h-[220px] lg:grid-cols-[196px_minmax(0,1fr)] lg:rounded-[18px] lg:shadow-[0_12px_32px_rgba(20,20,18,0.05)]"
    >
      <div className="min-h-full overflow-hidden">
        <Photo
          src={item.image}
          alt={item.title}
          className="transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex min-w-0 flex-col justify-between gap-3 px-3.5 py-3 lg:px-[22px] lg:py-5">
        <div>
          <NewsMeta item={item} />
          <h3 className="news-display mb-2 text-[17px] font-medium leading-[1.22] text-[#141414] transition-colors group-hover:text-[#6f623d] lg:text-[21px]">
            {item.title}
          </h3>
          <p className="hidden text-[13px] leading-[1.52] text-[#555450] lg:mb-3.5 lg:block">
            {item.excerpt}
          </p>
        </div>
        <ReadMore label="Baca" />
      </div>
    </Link>
  );
}

function NewsMeta({ item, villageName }: { item: News; villageName?: string }) {
  return (
    <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 lg:mb-3 lg:gap-x-2.5">
      <span className="inline-flex items-center rounded-full bg-[#f3f1ec] px-[9px] py-[3px] text-[10.5px] font-semibold tracking-[0.03em] text-[#6f623d] lg:px-[11px] lg:py-1 lg:text-[11px]">
        {item.category}
      </span>
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#777570] lg:text-xs">
        <CalendarDays className="size-3.5" aria-hidden="true" />
        {tanggal(item.date)}
        {villageName && <span>· {villageName}</span>}
      </span>
    </div>
  );
}

function ReadMore({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#141414] lg:text-[13px]">
      {label}
      <span className="inline-flex size-[22px] items-center justify-center rounded-full bg-[#141414] text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 lg:size-6">
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </span>
    </span>
  );
}
