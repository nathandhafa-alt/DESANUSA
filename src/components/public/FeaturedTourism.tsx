import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { Photo } from "@/components/common/Photo";
import type { Tourism, Village } from "@/types";
import { formatRegencyName } from "@/utils/format";

const REPEAT_COUNT = 5;
const AUTO_SPEED = 52;
const SNAP_DURATION = 420;
const DRAG_THRESHOLD = 8;

export function FeaturedTourism({
  tourism,
  villages,
}: {
  tourism: Tourism[];
  villages: Village[];
}) {
  const carouselItems = useMemo(
    () =>
      tourism.length > 1 ? Array.from({ length: REPEAT_COUNT }, () => tourism).flat() : tourism,
    [tourism],
  );
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLElement | null)[]>([]);
  const moveByRef = useRef<(direction: number) => void>(() => {});
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const activeTourism = tourism[activeIndex % Math.max(1, tourism.length)];
  const activeVillage = villages.find((village) => village.id === activeTourism?.villageId);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const itemCount = tourism.length;
    if (!viewport || !track || itemCount === 0) return;

    let viewportWidth = 0;
    let cardWidth = 0;
    let gap = 0;
    let centerOffset = 0;
    let setWidth = 0;
    let trackX = 0;
    let pointerDown = false;
    let dragging = false;
    let activePointerId: number | null = null;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let dragStartX = 0;
    let dragStartTrackX = 0;
    let autoFrame: number | null = null;
    let snapFrame: number | null = null;
    let lastAutoTime: number | null = null;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const wrapTrackX = () => {
      if (itemCount < 2 || setWidth === 0) return;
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
        card.style.transform = `perspective(1100px) rotateY(${Math.max(-22, Math.min(22, -signedDistance * 13)).toFixed(2)}deg) scale(${Math.max(0.7, 1.08 - 0.17 * distance).toFixed(4)})`;
        card.style.opacity = Math.max(0.36, 1 - distance * 0.22).toFixed(3);
        card.style.zIndex = String(Math.max(1, Math.round(100 - distance * 20)));
        card.style.borderColor = distance < 0.45 ? "#fff" : "rgba(255,255,255,.72)";
        card.style.boxShadow =
          distance < 0.45 ? "0 26px 56px rgba(20,20,18,.38)" : "0 14px 32px rgba(20,20,18,.22)";
      });

      const nextActiveIndex = centeredIndex % itemCount;
      if (nextActiveIndex !== activeIndexRef.current) {
        activeIndexRef.current = nextActiveIndex;
        setActiveIndex(nextActiveIndex);
      }
    };

    const measure = () => {
      const firstCard = cardsRef.current[0];
      if (!firstCard) return;
      const viewportStyle = window.getComputedStyle(viewport);
      const trackStyle = window.getComputedStyle(track);
      const padding =
        (Number.parseFloat(viewportStyle.paddingLeft) || 0) +
        (Number.parseFloat(viewportStyle.paddingRight) || 0);
      viewportWidth = viewport.clientWidth - padding;
      cardWidth = firstCard.offsetWidth;
      gap = Number.parseFloat(trackStyle.columnGap) || 0;
      centerOffset = (viewportWidth - cardWidth) / 2;
      setWidth = itemCount * (cardWidth + gap);
      const middleSetStart = itemCount * Math.floor(REPEAT_COUNT / 2);
      trackX = (itemCount > 1 ? middleSetStart : 0) * (cardWidth + gap) - centerOffset;
      wrapTrackX();
      render();
    };

    const stopAuto = () => {
      if (autoFrame !== null) cancelAnimationFrame(autoFrame);
      autoFrame = null;
      lastAutoTime = null;
    };

    const stopSnap = () => {
      if (snapFrame !== null) cancelAnimationFrame(snapFrame);
      snapFrame = null;
    };

    const animateTo = (targetX: number) => {
      stopSnap();
      const startX = trackX;
      const delta = targetX - startX;
      const startTime = performance.now();
      const duration = reducedMotion ? 0 : SNAP_DURATION;
      const step = (now: number) => {
        const progress = duration === 0 ? 1 : Math.min(1, (now - startTime) / duration);
        trackX = startX + delta * (1 - Math.pow(1 - progress, 3));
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

    const moveBy = (direction: number) => {
      if (itemCount < 2) return;
      stopAuto();
      const nearestIndex = Math.round((trackX + centerOffset) / (cardWidth + gap));
      animateTo((nearestIndex + direction) * (cardWidth + gap) - centerOffset);
    };
    moveByRef.current = moveBy;

    const autoTick = (timestamp: number) => {
      if (pointerDown || snapFrame !== null || document.hidden) {
        autoFrame = requestAnimationFrame(autoTick);
        lastAutoTime = timestamp;
        return;
      }
      if (lastAutoTime === null) lastAutoTime = timestamp;
      const elapsed = Math.min(0.05, (timestamp - lastAutoTime) / 1000);
      lastAutoTime = timestamp;
      trackX -= AUTO_SPEED * elapsed;
      wrapTrackX();
      render();
      autoFrame = requestAnimationFrame(autoTick);
    };

    const startAuto = () => {
      if (itemCount < 2 || reducedMotion || autoFrame !== null) return;
      lastAutoTime = null;
      autoFrame = requestAnimationFrame(autoTick);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;
      pointerDown = true;
      activePointerId = event.pointerId;
      pointerStartX = event.clientX;
      pointerStartY = event.clientY;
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
        dragStartX = pointerStartX;
        dragStartTrackX = trackX;
        viewport.classList.add("is-dragging");
        viewport.style.cursor = "grabbing";
        viewport.setPointerCapture(event.pointerId);
      }
      trackX = dragStartTrackX - (event.clientX - dragStartX);
      wrapTrackX();
      render();
    };

    const onPointerUp = (event: PointerEvent) => {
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
      const nearestIndex = Math.round((trackX + centerOffset) / (cardWidth + gap));
      animateTo(nearestIndex * (cardWidth + gap) - centerOffset);
    };

    const onPointerEnter = () => stopAuto();
    const onPointerLeave = () => startAuto();
    const resizeObserver = new ResizeObserver(measure);
    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerup", onPointerUp);
    viewport.addEventListener("pointercancel", onPointerUp);
    viewport.addEventListener("pointerenter", onPointerEnter);
    viewport.addEventListener("pointerleave", onPointerLeave);
    resizeObserver.observe(viewport);
    measure();
    startAuto();

    return () => {
      stopAuto();
      stopSnap();
      resizeObserver.disconnect();
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerup", onPointerUp);
      viewport.removeEventListener("pointercancel", onPointerUp);
      viewport.removeEventListener("pointerenter", onPointerEnter);
      viewport.removeEventListener("pointerleave", onPointerLeave);
      moveByRef.current = () => {};
    };
  }, [tourism, carouselItems]);

  return (
    <section
      aria-label="Wisata unggulan"
      className="relative isolate overflow-hidden bg-[#f9f8f6] pb-9 pt-7 md:py-16"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <AnimatePresence initial={false}>
          {activeTourism && (
            <motion.div
              key={activeTourism.id}
              className="absolute -inset-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
            >
              <Photo
                src={activeTourism.image}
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
            Wisata unggulan
          </p>
          <h2 className="display mb-2 text-[30px] text-foreground sm:mb-3 md:text-5xl">
            Destinasi yang layak dituju
          </h2>
          <p className="mb-1 max-w-2xl text-[13px] leading-[1.5] text-foreground/75 sm:mb-0 md:text-base">
            Jelajahi keindahan dan pengalaman wisata pilihan di Jawa Tengah.
          </p>
        </div>
        <Link
          to="/wisata"
          className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-foreground/15 bg-white/90 px-3.5 py-2 text-xs font-medium text-foreground shadow-soft transition hover:-translate-y-0.5 hover:border-foreground/35 hover:bg-white sm:gap-2 sm:px-5 sm:py-3 sm:text-sm"
        >
          Semua wisata <ArrowUpRight className="size-4" />
        </Link>
      </header>

      {activeTourism ? (
        <div className="relative z-10 mt-0 sm:mt-2">
          <div
            ref={viewportRef}
            className="cursor-grab overflow-hidden px-0 py-6 sm:px-8 sm:py-8 md:px-12"
            role="region"
            aria-label="Jelajahi destinasi wisata pilihan"
            style={{
              WebkitMaskImage:
                "linear-gradient(90deg, transparent 0%, rgba(0,0,0,.6) 8%, #000 18%, #000 82%, rgba(0,0,0,.6) 92%, transparent 100%)",
              maskImage:
                "linear-gradient(90deg, transparent 0%, rgba(0,0,0,.6) 8%, #000 18%, #000 82%, rgba(0,0,0,.6) 92%, transparent 100%)",
            }}
          >
            <div
              ref={trackRef}
              className="flex w-max touch-pan-y gap-3 will-change-transform sm:gap-[18px]"
            >
              {carouselItems.map((item, index) => (
                <article
                  key={`${item.id}-${index}`}
                  ref={(element) => {
                    cardsRef.current[index] = element;
                  }}
                  aria-hidden="true"
                  className="relative aspect-[2/3] w-[228px] shrink-0 overflow-hidden rounded-xl border-2 border-white/75 md:w-[264px]"
                  style={{ willChange: "transform, opacity", transformOrigin: "center center" }}
                >
                  <Photo
                    src={item.image}
                    alt=""
                    eager={index === tourism.length * Math.floor(REPEAT_COUNT / 2) + activeIndex}
                    className="absolute inset-0 size-full select-none object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/40 to-black/75" />
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3 sm:p-4">
                    <span className="inline-flex min-w-0 items-center gap-1 rounded-full border border-white/35 bg-white/20 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-md sm:px-2.5 sm:text-[11px]">
                      <MapPin className="size-3 shrink-0" />
                      <span className="truncate">{item.category}</span>
                    </span>
                    <span className="text-xs font-semibold tabular-nums text-white/90">
                      {String((index % tourism.length) + 1).padStart(2, "0")}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div
            className="pointer-events-none absolute inset-x-0 top-[58%] flex -translate-y-1/2 items-center justify-center px-14 text-center sm:px-20"
            aria-live="polite"
          >
            <div className="pointer-events-auto max-w-[330px] text-white [text-shadow:0_3px_20px_rgba(0,0,0,0.8)] sm:max-w-[580px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeTourism.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <h3 className="font-sans text-2xl font-bold uppercase leading-[1.14] tracking-[0.07em] sm:text-[34px] sm:tracking-[0.08em]">
                    {activeTourism.name}
                  </h3>
                  <div className="mx-auto my-[11px] h-px w-7 bg-white/90 sm:my-3 sm:w-9" />
                  <p className="mx-auto mb-2 max-w-[40ch] text-[12.5px] leading-[1.48] text-white/95 sm:mb-3.5 sm:text-sm">
                    {activeVillage
                      ? `${activeVillage.name}, ${formatRegencyName(activeVillage.regency)}`
                      : activeTourism.description}
                  </p>
                  <Link
                    to="/wisata/$id"
                    params={{ id: activeTourism.id }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/95 py-1.5 pl-3.5 pr-1.5 text-xs font-semibold text-foreground shadow-lg transition hover:bg-white sm:gap-2 sm:pl-4"
                  >
                    Lihat destinasi
                    <span className="flex size-5 items-center justify-center rounded-full bg-foreground text-white sm:size-7">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {tourism.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Destinasi sebelumnya"
                onClick={() => moveByRef.current(-1)}
                className="absolute left-2.5 top-1/2 z-20 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/15 bg-white/90 text-foreground shadow-soft backdrop-blur transition hover:bg-white sm:left-5 sm:size-11"
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Destinasi berikutnya"
                onClick={() => moveByRef.current(1)}
                className="absolute right-2.5 top-1/2 z-20 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/15 bg-white/90 text-foreground shadow-soft backdrop-blur transition hover:bg-white sm:right-5 sm:size-11"
              >
                <ArrowRight className="size-4" />
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="container-page relative z-10 mt-6">
          <p className="rounded-2xl border border-foreground/10 bg-white/75 px-5 py-8 text-center text-sm text-muted-foreground">
            Belum ada destinasi unggulan yang dapat ditampilkan.
          </p>
        </div>
      )}
    </section>
  );
}
