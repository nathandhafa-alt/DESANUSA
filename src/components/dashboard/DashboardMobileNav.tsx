import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { MenuItem } from "@/dashboard/types";
import { cn } from "@/lib/utils";

const WHEEL_RADIUS = 83;

export function DashboardMobileNav({ items, activeKey }: { items: MenuItem[]; activeKey: string }) {
  const navigate = useNavigate();
  const availableItems = items.filter((item) => !item.hidden);
  const activeIndex = Math.max(
    0,
    availableItems.findIndex((item) => item.key === activeKey),
  );
  const step = availableItems.length ? 360 / availableItems.length : 0;
  const [wheelAngle, setWheelAngle] = useState(-activeIndex * step);
  const angleRef = useRef(wheelAngle);
  const previousIndexRef = useRef(activeIndex);
  const dragStartXRef = useRef<number | null>(null);
  const draggedRef = useRef(false);
  const wheelLockedRef = useRef(false);
  const wheelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const changePage = (nextIndex: number) => {
    if (!availableItems.length) return;
    const boundedIndex = (nextIndex + availableItems.length) % availableItems.length;
    const currentIndex = previousIndexRef.current;
    let difference = boundedIndex - currentIndex;
    if (difference > availableItems.length / 2) difference -= availableItems.length;
    if (difference < -availableItems.length / 2) difference += availableItems.length;

    angleRef.current -= difference * step;
    setWheelAngle(angleRef.current);
    previousIndexRef.current = boundedIndex;
    void navigate({
      to: "/dashboard/$page",
      params: { page: availableItems[boundedIndex].key },
    });
  };

  useEffect(() => {
    if (!availableItems.length || activeIndex === previousIndexRef.current) return;
    let difference = activeIndex - previousIndexRef.current;
    if (difference > availableItems.length / 2) difference -= availableItems.length;
    if (difference < -availableItems.length / 2) difference += availableItems.length;

    angleRef.current -= difference * step;
    setWheelAngle(angleRef.current);
    previousIndexRef.current = activeIndex;
  }, [activeIndex, availableItems.length, step]);

  useEffect(
    () => () => {
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
    },
    [],
  );

  if (!availableItems.length) return null;

  const activeItem = availableItems[activeIndex];
  const ActiveIcon = activeItem.icon;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 bg-[#fef8f3] px-4 pb-[env(safe-area-inset-bottom)] pt-3 text-[#1d1b18] shadow-[0_-8px_24px_rgba(15,46,31,0.12)] lg:hidden">
      <div className="flex flex-col items-center gap-2">
        <div
          className="inline-flex items-center gap-2 rounded-full border border-[#1e4d36] bg-[#0f2e1f] px-3 py-1 text-[11px] font-semibold text-white shadow-[0_4px_12px_rgba(15,46,31,0.16)]"
          aria-live="polite"
        >
          <span className="size-1.5 rounded-full bg-[#d1b46a]" aria-hidden="true" />
          <span>{activeItem.label}</span>
          <span className="text-[10px] text-[#d1b46a]">
            {activeIndex + 1}/{availableItems.length}
          </span>
        </div>

        <div className="relative h-[114px] w-[260px] overflow-hidden border-b-[1.5px] border-[#e2dbd0]">
          <nav
            aria-label="Navigasi dashboard"
            onWheel={(event) => {
              event.preventDefault();
              if (wheelLockedRef.current) return;
              const delta =
                Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
              if (Math.abs(delta) < 4) return;

              changePage(previousIndexRef.current + (delta > 0 ? 1 : -1));
              wheelLockedRef.current = true;
              wheelTimerRef.current = setTimeout(() => {
                wheelLockedRef.current = false;
              }, 95);
            }}
            onPointerDown={(event) => {
              dragStartXRef.current = event.clientX;
              draggedRef.current = false;
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (dragStartXRef.current === null) return;
              const delta = event.clientX - dragStartXRef.current;
              if (Math.abs(delta) < 22) return;

              draggedRef.current = true;
              changePage(previousIndexRef.current + (delta < 0 ? 1 : -1));
              dragStartXRef.current = event.clientX;
            }}
            onPointerUp={() => {
              dragStartXRef.current = null;
            }}
            onPointerCancel={() => {
              dragStartXRef.current = null;
            }}
            className="absolute inset-0 flex touch-none select-none justify-center"
          >
            <div className="absolute left-1/2 top-[10px] flex size-[240px] -translate-x-1/2 items-center justify-center rounded-full border border-[#e2dbd0] bg-white shadow-[0_-6px_24px_rgba(15,46,31,0.12),0_2px_8px_rgba(29,27,24,0.06)]">
              <span
                className="absolute left-1/2 top-1 z-20 size-2 -translate-x-1/2 rounded-full bg-[#d1b46a] shadow-[0_0_0_3px_white]"
                aria-hidden="true"
              />
              <div
                className="relative size-[220px] rounded-full border-2 border-[#d1b46a] bg-[radial-gradient(circle_at_center,#164a32_0%,#0f2e1f_72%,#0b2317_100%)] transition-transform duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `rotate(${wheelAngle}deg)` }}
              >
                <div className="pointer-events-none absolute inset-6 rounded-full border border-dashed border-[#d1b46a]/25" />
                {availableItems.map((item, index) => {
                  const Icon = item.icon;
                  const baseAngle = index * step - 90;
                  const radians = (baseAngle * Math.PI) / 180;
                  const x = Math.cos(radians) * WHEEL_RADIUS;
                  const y = Math.sin(radians) * WHEEL_RADIUS;
                  const selected = index === activeIndex;

                  return (
                    <button
                      key={item.key}
                      type="button"
                      aria-label={item.label}
                      aria-current={selected ? "page" : undefined}
                      title={item.label}
                      onClick={() => {
                        if (draggedRef.current) {
                          draggedRef.current = false;
                          return;
                        }
                        changePage(index);
                      }}
                      className={cn(
                        "absolute left-1/2 top-1/2 -ml-4 -mt-4 flex size-8 items-center justify-center rounded-full transition-[background-color,color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d1b46a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#164a32]",
                        selected
                          ? "bg-[#d1b46a] text-[#0f2e1f] shadow-[0_0_0_3px_rgba(209,180,106,0.32)]"
                          : "bg-white/[0.08] text-[#dce7e0] hover:bg-white/15",
                      )}
                      style={{
                        transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${-wheelAngle}deg)`,
                      }}
                    >
                      <Icon className="size-[17px]" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
            <div
              className="pointer-events-none absolute left-1/2 top-[44%] z-20 flex size-[68px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-start rounded-full border-[2.5px] border-[#d1b46a] bg-[#fef8f3] pt-2 shadow-[0_-2px_14px_rgba(0,0,0,0.22)]"
              aria-hidden="true"
            >
              <ActiveIcon className="size-5 fill-[#164a32] text-[#164a32]" />
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}
