import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Photo } from "@/components/common/Photo";
import type { Village } from "@/types";
import { formatRegencyName } from "@/utils/format";

const REPEAT_COUNT = 5;
const PAGE_SIZE = 8;
const AUTO_SPEED = 52;
const RESUME_DELAY = 10_000;
const SNAP_DURATION = 420;
const DRAG_THRESHOLD = 8;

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
  const carouselVillages = pageVillages.length > 1 ? repeatedVillages : pageVillages;
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLElement | null)[]>([]);
  const previousSlideRef = useRef<HTMLButtonElement>(null);
  const nextSlideRef = useRef<HTMLButtonElement>(null);
  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    setPage((current) => Math.min(current, Math.max(0, pageCount - 1)));
  }, [pageCount]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const shell = shellRef.current;
    const villageCount = pageVillages.length;
    if (!viewport || !track || !shell || villageCount === 0) return;

    let viewportWidth = 0;
    let cardWidth = 0;
    let gap = 0;
    let centerOffset = 0;
    let setWidth = 0;
    let trackX = 0;
    let initialized = false;
    let pointerDown = false;
    let dragging = false;
    let activePointerId: number | null = null;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let pointerStartTime = 0;
    let dragStartX = 0;
    let dragStartTrackX = 0;
    let lastPointerX = 0;
    let lastPointerTime = 0;
    let dragVelocity = 0;
    let autoPlaying = false;
    let autoFrame: number | null = null;
    let snapFrame: number | null = null;
    let lastAutoTime: number | null = null;
    let resumeTimer: number | undefined;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const wrapTrackX = () => {
      if (villageCount < 2 || setWidth === 0) return;
      const minX = 1.5 * setWidth - centerOffset;
      const maxX = 2.5 * setWidth - centerOffset;
      while (trackX < minX) trackX += setWidth;
      while (trackX > maxX) trackX -= setWidth;
    };

    const render = () => {
      if (cardWidth === 0 || viewportWidth === 0) return;
      track.style.transform = `translate3d(${-trackX}px, 0, 0)`;

      const screenCenter = viewportWidth / 2;
      let closestDistance = Number.POSITIVE_INFINITY;
      let centeredIndex = 0;

      cardsRef.current.forEach((card, index) => {
        if (!card) return;
        const cardCenter = index * (cardWidth + gap) + cardWidth / 2 - trackX;
        const signedDistance = (cardCenter - screenCenter) / (cardWidth + gap);
        const distance = Math.abs(signedDistance);
        if (distance < closestDistance) {
          closestDistance = distance;
          centeredIndex = index;
        }

        const scale = Math.max(0.7, 1.08 - 0.17 * distance);
        const rotateY = Math.max(-22, Math.min(22, -signedDistance * 13));
        card.style.transform = `perspective(1100px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.style.opacity = Math.max(0.36, 1 - distance * 0.22).toFixed(3);
        card.style.zIndex = String(Math.max(1, Math.round(100 - distance * 20)));
        card.style.borderColor = distance < 0.45 ? "#fff" : "rgba(255,255,255,.72)";
        card.style.boxShadow =
          distance < 0.45 ? "0 26px 56px rgba(20,20,18,.38)" : "0 14px 32px rgba(20,20,18,.22)";
      });

      const nextActiveIndex = ((centeredIndex % villageCount) + villageCount) % villageCount;
      if (nextActiveIndex !== activeIndexRef.current) {
        activeIndexRef.current = nextActiveIndex;
        setActiveIndex(nextActiveIndex);
      }
    };

    const measure = () => {
      const firstCard = cardsRef.current[0];
      if (!firstCard) return;

      const oldStep = cardWidth + gap;
      const oldCenterOffset = centerOffset;
      const oldIndex =
        initialized && oldStep > 0
          ? Math.round((trackX + oldCenterOffset) / oldStep)
          : villageCount > 1
            ? villageCount * Math.floor(REPEAT_COUNT / 2)
            : 0;
      const viewportStyle = window.getComputedStyle(viewport);
      const trackStyle = window.getComputedStyle(track);
      const padding =
        (Number.parseFloat(viewportStyle.paddingLeft) || 0) +
        (Number.parseFloat(viewportStyle.paddingRight) || 0);

      viewportWidth = viewport.clientWidth - padding;
      cardWidth = firstCard.offsetWidth;
      gap = Number.parseFloat(trackStyle.columnGap) || 0;
      centerOffset = (viewportWidth - cardWidth) / 2;
      setWidth = villageCount * (cardWidth + gap);
      trackX = oldIndex * (cardWidth + gap) - centerOffset;
      initialized = true;
      wrapTrackX();
      render();
    };

    const stopAuto = () => {
      autoPlaying = false;
      if (autoFrame !== null) cancelAnimationFrame(autoFrame);
      autoFrame = null;
    };

    const stopSnap = () => {
      if (snapFrame !== null) cancelAnimationFrame(snapFrame);
      snapFrame = null;
    };

    const autoTick = (timestamp: number) => {
      if (!autoPlaying) return;
      if (lastAutoTime === null) lastAutoTime = timestamp;
      const elapsed = Math.min(0.05, (timestamp - lastAutoTime) / 1000);
      lastAutoTime = timestamp;
      trackX -= AUTO_SPEED * elapsed;
      wrapTrackX();
      render();
      autoFrame = requestAnimationFrame(autoTick);
    };

    const startAuto = () => {
      if (
        autoPlaying ||
        dragging ||
        snapFrame !== null ||
        villageCount < 2 ||
        reducedMotion ||
        hoverRef.current ||
        focusRef.current
      ) {
        return;
      }
      autoPlaying = true;
      lastAutoTime = null;
      autoFrame = requestAnimationFrame(autoTick);
    };

    const scheduleResume = () => {
      window.clearTimeout(resumeTimer);
      if (villageCount > 1 && !reducedMotion) {
        resumeTimer = window.setTimeout(startAuto, RESUME_DELAY);
      }
    };

    const animateTo = (targetX: number) => {
      stopSnap();
      const startX = trackX;
      const delta = targetX - startX;
      const startTime = performance.now();
      const duration = reducedMotion ? 0 : SNAP_DURATION;

      const step = (now: number) => {
        const progress = duration === 0 ? 1 : Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        trackX = startX + delta * eased;
        wrapTrackX();
        render();

        if (progress < 1) {
          snapFrame = requestAnimationFrame(step);
        } else {
          snapFrame = null;
          render();
        }
      };

      snapFrame = requestAnimationFrame(step);
    };

    const stepBy = (direction: number) => {
      if (villageCount < 2) return;
      stopAuto();
      const nearestIndex = Math.round((trackX + centerOffset) / (cardWidth + gap));
      animateTo((nearestIndex + direction) * (cardWidth + gap) - centerOffset);
      scheduleResume();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;
      pointerDown = true;
      activePointerId = event.pointerId;
      pointerStartX = event.clientX;
      pointerStartY = event.clientY;
      pointerStartTime = performance.now();
      dragVelocity = 0;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!pointerDown || event.pointerId !== activePointerId) return;

      if (!dragging) {
        const deltaX = event.clientX - pointerStartX;
        const deltaY = event.clientY - pointerStartY;
        if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < DRAG_THRESHOLD) return;
        if (Math.abs(deltaY) >= Math.abs(deltaX)) {
          pointerDown = false;
          activePointerId = null;
          return;
        }

        stopAuto();
        stopSnap();
        dragging = true;
        viewport.classList.add("is-dragging");
        viewport.style.cursor = "grabbing";
        dragStartX = pointerStartX;
        dragStartTrackX = trackX;
        lastPointerX = pointerStartX;
        lastPointerTime = pointerStartTime;
        viewport.setPointerCapture(event.pointerId);
      }

      const now = performance.now();
      const elapsed = Math.max(1, now - lastPointerTime);
      dragVelocity = Math.max(-1.2, Math.min(1.2, (event.clientX - lastPointerX) / elapsed));
      lastPointerX = event.clientX;
      lastPointerTime = now;
      trackX = dragStartTrackX - (event.clientX - dragStartX);
      wrapTrackX();
      render();
      scheduleResume();
    };

    const endDrag = (event: PointerEvent) => {
      if (!pointerDown || event.pointerId !== activePointerId) return;
      pointerDown = false;
      activePointerId = null;
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove("is-dragging");
      viewport.style.cursor = "grab";
      if (viewport.hasPointerCapture(event.pointerId)) {
        viewport.releasePointerCapture(event.pointerId);
      }
      const projectedX = trackX - dragVelocity * 180;
      const nearestIndex = Math.round((projectedX + centerOffset) / (cardWidth + gap));
      animateTo(nearestIndex * (cardWidth + gap) - centerOffset);
      scheduleResume();
    };

    const getHoveredCard = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return null;
      const card = target.closest("article");
      return card && track.contains(card) ? card : null;
    };

    const onCardPointerOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const card = getHoveredCard(event.target);
      if (!card) return;
      if (event.relatedTarget instanceof Node && card.contains(event.relatedTarget)) return;
      hoverRef.current = true;
      stopAuto();
    };

    const onCardPointerOut = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const card = getHoveredCard(event.target);
      if (!card) return;
      if (event.relatedTarget instanceof Node && card.contains(event.relatedTarget)) return;
      if (getHoveredCard(event.relatedTarget)) return;
      hoverRef.current = false;
      startAuto();
    };

    const onFocusIn = () => {
      focusRef.current = true;
      stopAuto();
    };

    const onFocusOut = (event: FocusEvent) => {
      const nextTarget = event.relatedTarget;
      if (nextTarget instanceof Node && shell.contains(nextTarget)) return;
      focusRef.current = false;
      startAuto();
    };

    const onPreviousSlide = () => stepBy(-1);
    const onNextSlide = () => stepBy(1);
    const previousSlide = previousSlideRef.current;
    const nextSlide = nextSlideRef.current;

    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);
    track.addEventListener("pointerover", onCardPointerOver);
    track.addEventListener("pointerout", onCardPointerOut);
    shell.addEventListener("focusin", onFocusIn);
    shell.addEventListener("focusout", onFocusOut);
    previousSlide?.addEventListener("click", onPreviousSlide);
    nextSlide?.addEventListener("click", onNextSlide);

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(viewport);
    measure();
    startAuto();

    return () => {
      stopAuto();
      stopSnap();
      window.clearTimeout(resumeTimer);
      resizeObserver.disconnect();
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerup", endDrag);
      viewport.removeEventListener("pointercancel", endDrag);
      track.removeEventListener("pointerover", onCardPointerOver);
      track.removeEventListener("pointerout", onCardPointerOut);
      shell.removeEventListener("focusin", onFocusIn);
      shell.removeEventListener("focusout", onFocusOut);
      previousSlide?.removeEventListener("click", onPreviousSlide);
      nextSlide?.removeEventListener("click", onNextSlide);
    };
  }, [pageVillages]);

  const activeVillage =
    pageVillages.length > 0 ? pageVillages[activeIndex % pageVillages.length] : undefined;

  return (
    <section
      aria-label="Desa yang sudah terbit"
      className="relative isolate min-h-[min(100svh,56rem)] overflow-hidden bg-slate-950 py-10 text-white md:min-h-[720px] md:py-0"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <AnimatePresence initial={false}>
          {activeVillage && (
            <motion.div
              key={activeVillage.id}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
            >
              <Photo src={activeVillage.image} alt="" eager className="scale-105" />
            </motion.div>
          )}
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />
      </div>

      <div className="container-page relative z-10 grid min-h-[min(100svh,56rem)] content-center gap-7 md:min-h-[720px] md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:items-center md:gap-10 lg:gap-14">
        {activeVillage ? (
          <>
            <div className="relative z-10 max-w-xl pt-4 [text-shadow:0_3px_18px_rgba(0,0,0,0.65)] md:pt-0">
              <p className="eyebrow text-gold">Jelajahi desa unggulan</p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeVillage.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  aria-live="polite"
                >
                  <h2 className="display mt-3 text-5xl uppercase leading-[0.98] sm:text-6xl lg:text-7xl">
                    {activeVillage.name}
                  </h2>
                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/90 sm:text-base">
                    {activeVillage.tagline}
                  </p>
                  <p className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-white/80 sm:text-sm">
                    <MapPin className="size-4 text-gold" />
                    {formatRegencyName(activeVillage.regency)}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link
                      to="/desa/$slug"
                      params={{ slug: activeVillage.slug }}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-gold-foreground shadow-lg transition hover:-translate-y-0.5 hover:brightness-105"
                    >
                      Jelajahi desa <ArrowUpRight className="size-4" />
                    </Link>
                    <Link
                      to="/desa"
                      className="inline-flex min-h-11 items-center rounded-full border border-white/55 bg-black/15 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
                    >
                      Semua desa
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>

              {pageCount > 1 && (
                <div className="mt-7 flex items-center gap-3 text-xs text-white/80">
                  <button
                    type="button"
                    aria-label="Halaman desa sebelumnya"
                    disabled={page === 0}
                    onClick={() => setPage((current) => Math.max(0, current - 1))}
                    className="flex size-8 items-center justify-center rounded-full border border-white/40 bg-black/15 transition hover:bg-white/15 disabled:opacity-40"
                  >
                    <ArrowLeft className="size-4" />
                  </button>
                  <span className="tabular-nums">
                    Kumpulan {page + 1} dari {pageCount}
                  </span>
                  <button
                    type="button"
                    aria-label="Halaman desa berikutnya"
                    disabled={page >= pageCount - 1}
                    onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
                    className="flex size-8 items-center justify-center rounded-full border border-white/40 bg-black/15 transition hover:bg-white/15 disabled:opacity-40"
                  >
                    <ArrowRight className="size-4" />
                  </button>
                </div>
              )}
            </div>

            <div ref={shellRef} className="relative min-w-0 md:-mr-8 lg:-mr-12">
              <div
                ref={viewportRef}
                className="cursor-grab overflow-hidden px-0 py-5 sm:px-8 sm:py-7 md:px-4 md:py-10"
                role="region"
                aria-label="Jelajahi desa pilihan"
                style={{
                  WebkitMaskImage:
                    "linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.6) 8%, #000 18%, #000 82%, rgba(0, 0, 0, 0.6) 92%, transparent 100%)",
                  maskImage:
                    "linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.6) 8%, #000 18%, #000 82%, rgba(0, 0, 0, 0.6) 92%, transparent 100%)",
                }}
              >
                <div
                  ref={trackRef}
                  className="flex w-max touch-pan-y gap-3 will-change-transform sm:gap-[18px]"
                >
                  {carouselVillages.map((village, index) => (
                    <article
                      key={`${village.id}-${index}`}
                      ref={(element) => {
                        cardsRef.current[index] = element;
                      }}
                      aria-hidden="true"
                      className="relative aspect-[4/5] w-[145px] shrink-0 overflow-hidden rounded-2xl border-2 border-white/75 sm:w-[190px] md:aspect-[2/3] md:w-[228px] lg:w-[250px]"
                      style={{
                        willChange: "transform, opacity",
                        transformOrigin: "center center",
                      }}
                    >
                      <Photo
                        src={village.image}
                        alt=""
                        eager={
                          index === pageVillages.length * Math.floor(REPEAT_COUNT / 2) + activeIndex
                        }
                        className="absolute inset-0 size-full select-none object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-black/20 to-black/80" />
                      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-2.5 sm:p-3">
                        <span className="inline-flex min-w-0 items-center gap-1 rounded-full border border-white/35 bg-black/20 px-2 py-1 text-[9px] font-medium text-white backdrop-blur-md sm:text-[10px]">
                          <MapPin className="size-3 shrink-0" />
                          <span className="truncate">
                            {formatRegencyName(village.regency).replace(/^Kabupaten /, "Kab. ")}
                          </span>
                        </span>
                      </div>
                      <div className="absolute inset-x-0 bottom-0 p-3 text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.85)] sm:p-4">
                        <p className="line-clamp-2 text-sm font-bold uppercase leading-tight tracking-wide sm:text-lg">
                          {village.name}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-white/85 sm:text-xs">
                          {village.tagline}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              {pageVillages.length > 1 && (
                <div className="flex items-center gap-3 px-2 sm:gap-4 md:px-4">
                  <button
                    ref={previousSlideRef}
                    type="button"
                    aria-label="Desa sebelumnya"
                    className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/55 bg-black/15 text-white backdrop-blur transition hover:bg-white/15 sm:size-10"
                  >
                    <ArrowLeft className="size-4" />
                  </button>
                  <button
                    ref={nextSlideRef}
                    type="button"
                    aria-label="Desa berikutnya"
                    className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/55 bg-black/15 text-white backdrop-blur transition hover:bg-white/15 sm:size-10"
                  >
                    <ArrowRight className="size-4" />
                  </button>
                  <div
                    className="h-px flex-1 overflow-hidden bg-white/45"
                    role="progressbar"
                    aria-label="Posisi desa"
                    aria-valuemin={1}
                    aria-valuemax={pageVillages.length}
                    aria-valuenow={activeIndex + 1}
                  >
                    <div
                      className="h-full bg-gold transition-[width] duration-300"
                      style={{ width: `${((activeIndex + 1) / pageVillages.length) * 100}%` }}
                    />
                  </div>
                  <span className="min-w-7 text-right text-xl font-bold tabular-nums text-white">
                    {String(page * PAGE_SIZE + activeIndex + 1).padStart(2, "0")}
                  </span>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-white/20 bg-black/25 px-5 py-8 text-center text-sm text-white/85 backdrop-blur-sm">
            Belum ada desa unggulan yang dapat ditampilkan.
          </div>
        )}
      </div>
    </section>
  );
}
