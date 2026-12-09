import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { MainLayout } from "@/layouts/MainLayout";
import { Photo } from "@/components/common/Photo";
import type { News, Village } from "@/types";

export function NewsArticlePage({
  item,
  village,
  portalSlug,
}: {
  item: News;
  village: Village | undefined;
  portalSlug?: string;
}) {
  const dark = Boolean(portalSlug);
  const colors = dark
    ? {
        card: "border-[#302d23] bg-[#11130f]",
        media: "bg-[#1d1b18]",
        title: "text-[#f2f0e9]",
        text: "text-[#cbc8be]",
        label: "text-[#f2f0e9]",
        divider: "border-[#373429]",
        icon: "bg-[#24231e] text-[#f2f0e9] hover:bg-[#302e27]",
        action: "bg-[#d1b46a] text-[#141411] hover:bg-[#dfc37b]",
      }
    : {
        card: "border-[#cdc6b8]/80 bg-white",
        media: "bg-[#f8f3ed]",
        title: "text-[#1d1b18]",
        text: "text-[#4b463c]",
        label: "text-[#1d1b18]",
        divider: "border-[#cdc6b8]/70",
        icon: "bg-white/95 text-[#1d1b18] hover:bg-white",
        action: "bg-[#f8f3ed] text-[#1d1b18] hover:bg-[#ede7e2]",
      };

  const content = (
    <div
      className={cn(
        "container-page flex items-center justify-center",
        dark
          ? "min-h-0 px-4 pb-8 pt-24 md:px-8 md:pb-10 md:pt-28"
          : "min-h-[calc(100svh-10rem)] px-4 py-8 md:min-h-[calc(100svh-12rem)] md:px-8 md:py-10",
      )}
    >
      <article
        className={cn(
          "mx-auto grid w-full max-w-[1040px] grid-cols-1 overflow-hidden rounded-3xl border shadow-md md:grid-cols-12",
          colors.card,
        )}
      >
        <div className={cn("relative h-[260px] md:col-span-6 md:h-[540px]", colors.media)}>
          <Photo src={item.image} alt={item.title} eager className="absolute inset-0" />
          {portalSlug ? (
            <Link
              to="/desa/$slug/berita"
              params={{ slug: portalSlug }}
              aria-label="Kembali ke berita desa"
              className={cn(
                "absolute left-3.5 top-3.5 flex size-9 items-center justify-center rounded-full shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold md:left-5 md:top-5 md:size-11",
                colors.icon,
              )}
            >
              <ArrowLeft className="size-[18px] md:size-5" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              to="/berita"
              aria-label="Kembali ke daftar berita"
              className={cn(
                "absolute left-3.5 top-3.5 flex size-9 items-center justify-center rounded-full shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564a27] md:left-5 md:top-5 md:size-11",
                colors.icon,
              )}
            >
              <ArrowLeft className="size-[18px] md:size-5" aria-hidden="true" />
            </Link>
          )}
        </div>

        <div className="flex flex-col justify-between p-5 md:col-span-6 md:p-8">
          <div>
            <p className="eyebrow mb-2 text-gold">{item.category}</p>
            <h1
              className={cn(
                dark
                  ? "display mb-4 text-4xl leading-[0.95] md:mb-6 md:text-5xl"
                  : "news-display mb-4 text-[28px] font-medium leading-tight md:mb-6 md:text-[34px]",
                colors.title,
              )}
            >
              {item.title}
            </h1>

            {village ? (
              portalSlug ? (
                <Link
                  to="/desa/$slug/berita"
                  params={{ slug: portalSlug }}
                  className={cn(
                    "mb-5 flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold md:mb-7 md:px-6 md:py-3.5 md:text-sm",
                    colors.action,
                  )}
                >
                  Kembali ke berita {village.name}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              ) : (
                <Link
                  to="/desa/$slug"
                  params={{ slug: village.slug }}
                  className={cn(
                    "mb-5 flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564a27] md:mb-7 md:px-6 md:py-3.5 md:text-sm",
                    colors.action,
                  )}
                >
                  Buka Portal {village.name}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              )
            ) : (
              <span
                aria-disabled="true"
                className={cn(
                  "mb-5 flex w-full items-center justify-center rounded-full px-4 py-3 text-xs font-semibold opacity-70 md:mb-7 md:px-6 md:py-3.5 md:text-sm",
                  colors.action,
                )}
              >
                Portal desa belum tersedia
              </span>
            )}

            <div>
              <h2
                className={cn(
                  "mb-1.5 text-[11px] font-bold uppercase tracking-wider md:mb-2 md:text-xs",
                  colors.label,
                )}
              >
                Keterangan
              </h2>
              <div className={cn("space-y-3 text-sm leading-relaxed md:text-[15px]", colors.text)}>
                {item.content.split("\n\n").map((paragraph, index) => (
                  <p key={`${item.id}-${index}`}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>

          <div
            className={cn(
              "mt-6 flex items-center justify-between gap-4 border-t pt-5 text-[11px] md:mt-8 md:pt-6 md:text-xs",
              colors.divider,
              colors.text,
            )}
          >
            <span className="min-w-0">Berita Desa{village ? ` · ${village.name}` : ""}</span>
            <span className="text-right">{item.author}</span>
          </div>
        </div>
      </article>
    </div>
  );

  return portalSlug ? content : <MainLayout>{content}</MainLayout>;
}
