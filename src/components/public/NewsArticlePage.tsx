import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { MainLayout } from "@/layouts/MainLayout";
import { Photo } from "@/components/common/Photo";
import type { News, Village } from "@/types";

export function NewsArticlePage({ item, village }: { item: News; village: Village | undefined }) {
  return (
    <MainLayout>
      <div className="container-page flex min-h-[calc(100svh-10rem)] items-center justify-center px-4 py-8 md:min-h-[calc(100svh-12rem)] md:px-8 md:py-10">
        <article className="mx-auto grid w-full max-w-[1040px] grid-cols-1 overflow-hidden rounded-3xl border border-[#cdc6b8]/80 bg-white shadow-md md:grid-cols-12">
          <div className="relative h-[260px] bg-[#f8f3ed] md:col-span-6 md:h-[540px]">
            <Photo src={item.image} alt={item.title} eager className="absolute inset-0" />
            <Link
              to="/berita"
              aria-label="Kembali ke daftar berita"
              className="absolute left-3.5 top-3.5 flex size-9 items-center justify-center rounded-full bg-white/95 text-[#1d1b18] shadow-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564a27] md:left-5 md:top-5 md:size-11"
            >
              <ArrowLeft className="size-[18px] md:size-5" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-col justify-between p-5 md:col-span-6 md:p-8">
            <div>
              <h1 className="news-display mb-4 text-[28px] font-medium leading-tight text-[#1d1b18] md:mb-6 md:text-[34px]">
                {item.title}
              </h1>

              {village ? (
                <Link
                  to="/desa/$slug"
                  params={{ slug: village.slug }}
                  className="mb-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#f8f3ed] px-4 py-3 text-xs font-semibold text-[#1d1b18] transition-colors hover:bg-[#ede7e2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564a27] md:mb-7 md:py-3.5 md:px-6 md:text-sm"
                >
                  Buka Portal {village.name}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="mb-5 flex w-full items-center justify-center rounded-full bg-[#f8f3ed] px-4 py-3 text-xs font-semibold text-[#7c766a] md:mb-7 md:py-3.5 md:px-6 md:text-sm"
                >
                  Portal desa belum tersedia
                </span>
              )}

              <div>
                <h2 className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1d1b18] md:mb-2 md:text-xs">
                  Keterangan
                </h2>
                <div className="space-y-3 text-sm leading-relaxed text-[#4b463c] md:text-[15px]">
                  {item.content.split("\n\n").map((paragraph, index) => (
                    <p key={`${item.id}-${index}`}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#cdc6b8]/70 pt-5 text-[11px] text-[#4b463c] md:mt-8 md:pt-6 md:text-xs">
              <span className="min-w-0">Berita Desa{village ? ` · ${village.name}` : ""}</span>
              <span className="text-right">{item.author}</span>
            </div>
          </div>
        </article>
      </div>
    </MainLayout>
  );
}
