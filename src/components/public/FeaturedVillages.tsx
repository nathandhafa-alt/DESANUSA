import { useCallback, useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Photo } from "@/components/common/Photo";
import type { Village } from "@/types";
import { formatRegencyName } from "@/utils/format";

const REPEAT_COUNT = 5;

export function FeaturedVillages({ villages }: { villages: Village[] }) {
  const repeatedVillages = useMemo(
    () => Array.from({ length: REPEAT_COUNT }, () => villages).flat(),
    [villages],
  );
  const initialIndex = villages.length * Math.floor(REPEAT_COUNT / 2);
  const [carouselRef, carouselApi] = useEmblaCarousel({
    align: "center",
    loop: true,
    startIndex: initialIndex,
  });
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);

  const updateSelectedIndex = useCallback(() => {
    if (carouselApi) setSelectedIndex(carouselApi.selectedScrollSnap());
  }, [carouselApi]);

  useEffect(() => {
    if (!carouselApi) return;
    updateSelectedIndex();
    carouselApi.on("select", updateSelectedIndex);
    carouselApi.on("reInit", updateSelectedIndex);
    return () => {
      carouselApi.off("select", updateSelectedIndex);
      carouselApi.off("reInit", updateSelectedIndex);
    };
  }, [carouselApi, updateSelectedIndex]);

  useEffect(() => {
    if (!carouselApi || villages.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: number;
    const scheduleNext = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        carouselApi.scrollNext();
        scheduleNext();
      }, 7000);
    };
    const pauseOnInteraction = () => scheduleNext();

    scheduleNext();
    carouselApi.on("pointerDown", pauseOnInteraction);
    carouselApi.on("select", pauseOnInteraction);
    return () => {
      window.clearTimeout(timer);
      carouselApi.off("pointerDown", pauseOnInteraction);
      carouselApi.off("select", pauseOnInteraction);
    };
  }, [carouselApi, villages.length]);

  const activeVillage = villages.length > 0 ? villages[selectedIndex % villages.length] : undefined;

  return (
    <section
      aria-label="Desa pilihan"
      className="relative isolate overflow-hidden bg-[#f9f8f6] py-14 md:py-16"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <AnimatePresence initial={false}>
          {activeVillage && (
            <motion.div
              key={activeVillage.id}
              className="absolute -inset-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
            >
              <Photo src={activeVillage.image} alt="" className="scale-105 blur-2xl" />
            </motion.div>
          )}
        </AnimatePresence>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_56%,rgba(255,255,255,0.42)_0%,rgba(255,255,255,0.7)_66%,rgba(255,255,255,0.88)_100%)]" />
      </div>

      <header className="container-page relative z-10 flex flex-col gap-6 pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-2 text-[#6f623d]">Desa pilihan</p>
          <h2 className="display mb-3 text-4xl text-foreground md:text-5xl">
            Setiap desa punya cerita
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-foreground/75 md:text-base">
            Dari kebun teh lereng Lawu hingga negeri di atas awan — masuk ke portal tiap desa dan
            kenali potensinya.
          </p>
        </div>
        <Link
          to="/desa"
          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-foreground/15 bg-white/90 px-5 py-3 text-sm font-medium text-foreground shadow-soft transition hover:-translate-y-0.5 hover:border-foreground/35 hover:bg-white"
        >
          Semua desa <ArrowUpRight className="size-4" />
        </Link>
      </header>

      {activeVillage ? (
        <div className="relative z-10 mt-2">
          <div
            className="overflow-hidden px-3 py-8 sm:px-8 md:px-12"
            ref={carouselRef}
            role="region"
            aria-label="Jelajahi desa pilihan"
          >
            <div className="flex touch-pan-y gap-[18px]">
              {repeatedVillages.map((village, index) => {
                const offset =
                  ((index - selectedIndex + repeatedVillages.length * 1.5) %
                    repeatedVillages.length) -
                  repeatedVillages.length / 2;
                const distance = Math.abs(offset);
                const scale = Math.max(0.7, 1.08 - 0.17 * distance);
                const rotateY = Math.max(-22, Math.min(22, -offset * 13));
                const opacity = Math.max(0.36, 1 - distance * 0.22);

                return (
                  <article
                    key={`${village.id}-${index}`}
                    aria-hidden="true"
                    className={`relative aspect-[2/3] w-[min(72vw,264px)] shrink-0 overflow-hidden rounded-xl border-2 transition-[border-color,box-shadow] duration-300 ${
                      index === selectedIndex
                        ? "border-white shadow-[0_26px_56px_rgba(20,20,18,0.38)]"
                        : "border-white/75 shadow-[0_14px_32px_rgba(20,20,18,0.22)]"
                    }`}
                    style={{
                      opacity,
                      transform: `perspective(1100px) rotateY(${rotateY}deg) scale(${scale})`,
                      zIndex: Math.max(1, Math.round(100 - distance * 20)),
                    }}
                  >
                    <Photo
                      src={village.image}
                      alt=""
                      className="absolute inset-0 size-full select-none object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/40 to-black/75" />
                    <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3 sm:p-4">
                      <span className="inline-flex min-w-0 items-center gap-1 rounded-full border border-white/35 bg-white/20 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md sm:text-[11px]">
                        <MapPin className="size-3 shrink-0" />
                        <span className="truncate">
                          {formatRegencyName(village.regency).replace(/^Kabupaten /, "Kab. ")}
                        </span>
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-white/90">
                        {String((index % villages.length) + 1).padStart(2, "0")}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center px-14 text-center sm:px-20"
            aria-live="polite"
          >
            <div className="pointer-events-auto max-w-[580px] text-white [text-shadow:0_3px_20px_rgba(0,0,0,0.8)]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeVillage.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <h3 className="font-sans text-2xl font-bold uppercase leading-tight tracking-[0.08em] sm:text-3xl">
                    {activeVillage.name}
                  </h3>
                  <div className="mx-auto my-3 h-px w-9 bg-white/90" />
                  <p className="mx-auto mb-4 max-w-[40ch] text-xs leading-relaxed text-white/95 sm:text-sm">
                    {activeVillage.tagline}
                  </p>
                  <Link
                    to="/desa/$slug"
                    params={{ slug: activeVillage.slug }}
                    className="inline-flex items-center gap-2 rounded-full bg-white/95 py-1.5 pl-4 pr-1.5 text-xs font-semibold text-foreground shadow-lg transition hover:bg-white"
                  >
                    Jelajahi desa
                    <span className="flex size-7 items-center justify-center rounded-full bg-foreground text-white">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <button
            type="button"
            onClick={() => carouselApi?.scrollPrev()}
            aria-label="Desa sebelumnya"
            className="absolute left-2 top-1/2 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/15 bg-white/90 text-foreground shadow-soft backdrop-blur transition hover:bg-white sm:left-5 sm:size-11"
          >
            <ArrowLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => carouselApi?.scrollNext()}
            aria-label="Desa berikutnya"
            className="absolute right-2 top-1/2 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/15 bg-white/90 text-foreground shadow-soft backdrop-blur transition hover:bg-white sm:right-5 sm:size-11"
          >
            <ArrowRight className="size-4" />
          </button>
        </div>
      ) : (
        <div className="container-page relative z-10 mt-6">
          <p className="rounded-2xl border border-foreground/10 bg-white/75 px-5 py-8 text-center text-sm text-muted-foreground">
            Belum ada desa unggulan yang dapat ditampilkan.
          </p>
        </div>
      )}
    </section>
  );
}
