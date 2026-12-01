import { CalendarDays, Share2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { NewsCard } from "@/components/cards";
import { PageHero } from "@/components/common/PageHero";
import { Button } from "@/components/ui/button";
import { useDb } from "@/services/store";
import type { News } from "@/types";
import { tanggal } from "@/utils/format";

/** News article with related stories. */
export function ArticleDetail({ item, portal }: { item: News; portal?: string }) {
  const s = useDb();
  const village = s.villages.find((v) => v.id === item.villageId);
  const related = s.news
    .filter((n) => n.id !== item.id && (portal ? n.villageId === item.villageId : n.category === item.category || n.villageId === item.villageId))
    .slice(0, 3);
  const cardPortal = portal ? { portal } : {};
  const crumbs = portal
    ? [{ label: village?.name ?? "Desa", href: `/desa/${portal}` }, { label: "Berita", href: `/desa/${portal}/berita` }, { label: item.category }]
    : [{ label: "Beranda", href: "/" }, { label: "Berita", href: "/berita" }, { label: item.category }];

  return (
    <>
      <PageHero image={item.image} eyebrow={item.category} title={item.title} crumbs={crumbs} />
      <article className="container-page max-w-3xl py-12">
        <div className="mb-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-border pb-6 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2"><UserRound className="size-4" />{item.author}</span>
          <span className="inline-flex items-center gap-2"><CalendarDays className="size-4" />{tanggal(item.date)}</span>
          <span>{village?.name}</span>
          <Button
            variant="outline" size="sm" className="ml-auto"
            onClick={() => {
              void navigator.clipboard?.writeText(window.location.href);
              toast.success("Tautan artikel disalin");
            }}
          >
            <Share2 /> Bagikan
          </Button>
        </div>
        <div className="space-y-6 text-lg leading-relaxed text-foreground/90">
          {item.content.split("\n\n").map((p, i) => (
            <p key={i} className={i === 0 ? "text-xl font-medium text-foreground" : ""}>{p}</p>
          ))}
        </div>
      </article>
      {related.length > 0 && (
        <section className="container-page border-t border-border py-14">
          <h2 className="display mb-8 text-4xl">Artikel terkait</h2>
          <div className="grid gap-8 md:grid-cols-3">{related.map((n) => <NewsCard key={n.id} item={n} {...cardPortal} />)}</div>
        </section>
      )}
    </>
  );
}
