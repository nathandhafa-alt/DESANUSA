import { useCallback, useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import AutoScroll from "embla-carousel-auto-scroll";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Photo } from "@/components/common/Photo";
import type { Village } from "@/types";
import { formatRegencyName } from "@/utils/format";

const REPEAT_COUNT = 5;
const PAGE_SIZE = 8;

export function FeaturedVillages({ villages }: { villages: Village[] }) {
  const [page, setPage] = useState(0);
  const pageCount = Math.ceil(villages.length / PAGE_SIZE);
  const pageVillages = useMemo(
    () => villages.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE),
    [page, villages],
  );
  const repeatedVillages = useMemo(
    () => Array.from({ length: REPEAT_COUNT }, () => pageVillages).flat(),
    [pageVillages],
  );
  const initialIndex = pageVillages.length * Math.floor(REPEAT_COUNT / 2);
  const autoScroll = useMemo(
    () =>
      AutoScroll({
        speed: 0.6,
        startDelay: 0,
        playOnInit: false,
        stopOnFocusIn: false,
        stopOnInteraction: false,
        stopOnMouseEnter: false,
      }),
    [],
  );
  const [carouselRef, carouselApi] = useEmblaCarousel(
    {
      align: "center",
      loop: true,
      startIndex: initialIndex,
    },
    [autoScroll],
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);

  useEffect(() => {
    setPage((current) => Math.min(current, Math.max(0, pageCount - 1)));
  }, [pageCount]);

  useEffect(() => {
    if (!carouselApi) return;
    carouselApi.scrollTo(initialIndex, false);
    setSelectedIndex(initialIndex);
  }, [carouselApi, initialIndex]);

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

    if (isHovered || hasFocus || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      autoScroll.stop();
      return;
    }

    autoScroll.play();
    return () => autoScroll.stop();
  }, [autoScroll, carouselApi, hasFocus, isHovered, villages.length]);

  const activeVillage =
    pageVillages.length > 0 ? pageVillages[selectedIndex % pageVillages.length] : undefined;

  return (
    <section
      aria-label="Desa yang sudah terbit"
      className="relative isolate overflow-hidden bg-[#f9f8f6] pb-9 pt-7 md:py-16"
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
              <Photo
                src={activeVillage.image}
                alt=""
                eager
                className="scale-105 blur-[14px] sm:blur-2xl"
              />
            </motion.div>
          )}
        </AnimatePresence>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_56%,rgba(255,255,255,0.28)_0%,rgba(255,255,255,0.58)_66%,rgba(255,255,255,0.82)_100%)] md:bg-[radial-gradient(ellipse_at_50%_56%,rgba(255,255,255,0.26)_0%,rgba(255,255,255,0.56)_66%,rgba(255,255,255,0.8)_100%)]" />
      </div>

      <header className="container-page relative z-10 flex flex-col gap-3 pb-2 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:pb-3">
        <div>
          <p className="eyebrow mb-1 text-[10.5px] text-[#6f623d] sm:mb-2 sm:text-xs">
            Desa terbit
          </p>
          <h2 className="display mb-2 text-[30px] text-foreground sm:mb-3 md:text-5xl">
            Setiap desa punya cerita
          </h2>
          <p className="mb-1 max-w-2xl text-[13px] leading-[1.5] text-foreground/75 sm:mb-0 md:text-base">
            Dari kebun teh lereng Lawu hingga negeri di atas awan — masuk ke portal tiap desa dan
            kenali potensinya.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {pageCount > 1 && (
            <>
              <button
                type="button"
                aria-label="Halaman desa sebelumnya"
                disabled={page === 0}
                onClick={() => setPage((current) => Math.max(0, current - 1))}
                className="flex size-9 items-center justify-center rounded-full border border-foreground/15 bg-white/90 text-foreground disabled:opacity-40"
              >
                <ArrowLeft className="size-4" />
              </button>
              <span className="text-xs tabular-nums text-muted-foreground">
                {page + 1}/{pageCount}
              </span>
              <button
                type="button"
                aria-label="Halaman desa berikutnya"
                disabled={page >= pageCount - 1}
                onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
                className="flex size-9 items-center justify-center rounded-full border border-foreground/15 bg-white/90 text-foreground disabled:opacity-40"
              >
                <ArrowRight className="size-4" />
              </button>
            </>
          )}
          <Link
            to="/desa"
            className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-foreground/15 bg-white/90 px-3.5 py-2 text-xs font-medium text-foreground shadow-soft transition hover:-translate-y-0.5 hover:border-foreground/35 hover:bg-white sm:gap-2 sm:px-5 sm:py-3 sm:text-sm"
          >
            Semua desa <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </header>

      {activeVillage ? (
        <div
          className="relative z-10 mt-0 sm:mt-2"
          onPointerEnter={() => setIsHovered(true)}
          onPointerLeave={() => setIsHovered(false)}
          onFocusCapture={() => setHasFocus(true)}
          onBlurCapture={(event) => {
            const nextTarget = event.relatedTarget;
            if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
              setHasFocus(false);
            }
          }}
        >
          <div
            className="overflow-hidden px-0 py-6 sm:px-8 sm:py-8 md:px-12"
            ref={carouselRef}
            role="region"
            aria-label="Jelajahi desa pilihan"
            style={{
              WebkitMaskImage:
                "linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.6) 8%, #000 18%, #000 82%, rgba(0, 0, 0, 0.6) 92%, transparent 100%)",
              maskImage:
                "linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.6) 8%, #000 18%, #000 82%, rgba(0, 0, 0, 0.6) 92%, transparent 100%)",
            }}
          >
            <div className="flex touch-pan-y gap-3 sm:gap-[18px]">
              {repeatedVillages.map((village, index) => {
                const offset =
                  repeatedVillages.length === 0
                    ? 0
                    : ((index - selectedIndex + repeatedVillages.length * 1.5) %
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
                    className={`relative aspect-[2/3] w-[228px] shrink-0 overflow-hidden rounded-xl border-2 transition-[transform,opacity,border-color,box-shadow] duration-700 ease-in-out motion-reduce:transition-none md:w-[264px] ${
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
                      eager={index === selectedIndex}
                      className="absolute inset-0 size-full select-none object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/40 to-black/75" />
                    <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3 sm:p-4">
                      <span className="inline-flex min-w-0 items-center gap-1 rounded-full border border-white/35 bg-white/20 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-md sm:px-2.5 sm:text-[11px]">
                        <MapPin className="size-3 shrink-0" />
                        <span className="truncate">
                          {formatRegencyName(village.regency).replace(/^Kabupaten /, "Kab. ")}
                        </span>
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-white/90">
                        {String(page * PAGE_SIZE + (index % pageVillages.length) + 1).padStart(
                          2,
                          "0",
                        )}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div
            className="pointer-events-none absolute inset-x-0 top-[58%] flex -translate-y-1/2 items-center justify-center px-14 text-center sm:px-20"
            aria-live="polite"
          >
            <div className="pointer-events-auto max-w-[330px] text-white [text-shadow:0_3px_20px_rgba(0,0,0,0.8)] sm:max-w-[580px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeVillage.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <h3 className="font-sans text-2xl font-bold uppercase leading-[1.14] tracking-[0.07em] sm:text-[34px] sm:tracking-[0.08em]">
                    {activeVillage.name}
                  </h3>
                  <div className="mx-auto my-[11px] h-px w-7 bg-white/90 sm:my-3 sm:w-9" />
                  <p className="mx-auto mb-3.5 max-w-[32ch] text-[12.5px] leading-[1.48] text-white/95 sm:mb-4 sm:max-w-[40ch] sm:text-sm">
                    {activeVillage.tagline}
                  </p>
                  <Link
                    to="/desa/$slug"
                    params={{ slug: activeVillage.slug }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/95 py-1.5 pl-3.5 pr-1.5 text-xs font-semibold text-foreground shadow-lg transition hover:bg-white sm:gap-2 sm:pl-4"
                  >
                    Jelajahi desa
                    <span className="flex size-5 items-center justify-center rounded-full bg-foreground text-white sm:size-7">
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
            className="absolute left-2.5 top-1/2 z-20 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/15 bg-white/90 text-foreground shadow-soft backdrop-blur transition hover:bg-white sm:left-5 sm:size-11"
          >
            <ArrowLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => carouselApi?.scrollNext()}
            aria-label="Desa berikutnya"
            className="absolute right-2.5 top-1/2 z-20 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/15 bg-white/90 text-foreground shadow-soft backdrop-blur transition hover:bg-white sm:right-5 sm:size-11"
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
