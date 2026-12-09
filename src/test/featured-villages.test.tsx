import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { seed } from "@/data/mock/seed";
import { FeaturedVillages } from "@/components/public/FeaturedVillages";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
}));

vi.mock("framer-motion", () => ({
  AnimatePresence: ({ children }: { children: ReactNode }) => children,
  motion: {
    div: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  },
}));

vi.mock("@/components/common/Photo", () => ({
  Photo: () => null,
}));

function dispatchPointerEvent(target: HTMLElement, type: string, init: PointerEventInit) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.entries(init).forEach(([key, value]) => {
    Object.defineProperty(event, key, { value });
  });
  fireEvent(target, event);
}

function getTrackX(track: Element) {
  const translate = track.getAttribute("style")?.match(/translate3d\((-?\d+(?:\.\d+)?)px/);
  return Number(translate?.[1]);
}

describe("FeaturedVillages", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) =>
      window.setTimeout(() => callback(performance.now()), 16),
    );
    vi.stubGlobal("cancelAnimationFrame", (id: number) => window.clearTimeout(id));
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(600);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("pauses on a village card, not the whole section", () => {
    render(<FeaturedVillages villages={seed.villages.slice(0, 2)} />);

    const carousel = screen.getByRole("region", { name: "Jelajahi desa pilihan" });
    const carouselWrapper = carousel.parentElement;
    const card = carousel.querySelector("article");
    expect(carouselWrapper).not.toBeNull();
    expect(card).not.toBeNull();
    const track = carousel.querySelector(".will-change-transform");
    expect(track).not.toBeNull();

    const initialTransform = track!.getAttribute("style");
    vi.advanceTimersByTime(48);
    expect(track!.getAttribute("style")).not.toBe(initialTransform);

    fireEvent.pointerEnter(carouselWrapper!);
    const sectionHoverTransform = track!.getAttribute("style");
    vi.advanceTimersByTime(48);
    expect(track!.getAttribute("style")).not.toBe(sectionHoverTransform);

    dispatchPointerEvent(card!, "pointerover", {
      pointerType: "mouse",
      relatedTarget: carouselWrapper,
    });
    const cardHoverTransform = track!.getAttribute("style");
    vi.advanceTimersByTime(200);
    expect(track!.getAttribute("style")).toBe(cardHoverTransform);

    dispatchPointerEvent(card!, "pointerout", {
      pointerType: "mouse",
      relatedTarget: carouselWrapper,
    });
    vi.advanceTimersByTime(48);
    expect(track!.getAttribute("style")).not.toBe(cardHoverTransform);
  });

  it("keeps vertical pointer gestures available for page scrolling", () => {
    render(<FeaturedVillages villages={seed.villages.slice(0, 2)} />);

    const carousel = screen.getByRole("region", { name: "Jelajahi desa pilihan" });
    const track = carousel.querySelector(".will-change-transform");
    expect(track).not.toBeNull();

    dispatchPointerEvent(carousel, "pointerdown", {
      button: 0,
      clientX: 100,
      clientY: 100,
      isPrimary: true,
      pointerId: 1,
      pointerType: "touch",
    });
    dispatchPointerEvent(carousel, "pointermove", {
      clientX: 102,
      clientY: 140,
      isPrimary: true,
      pointerId: 1,
      pointerType: "touch",
    });

    const transformAfterVerticalGesture = track!.getAttribute("style");
    vi.advanceTimersByTime(48);
    expect(track!.getAttribute("style")).not.toBe(transformAfterVerticalGesture);
  });

  it("only starts dragging after horizontal pointer movement", () => {
    render(<FeaturedVillages villages={seed.villages.slice(0, 2)} />);

    const carousel = screen.getByRole("region", { name: "Jelajahi desa pilihan" });
    const track = carousel.querySelector(".will-change-transform");
    expect(track).not.toBeNull();

    const capturedPointers = new Set<number>();
    const setPointerCapture = vi.fn((pointerId: number) => capturedPointers.add(pointerId));
    const hasPointerCapture = vi.fn((pointerId: number) => capturedPointers.has(pointerId));
    const releasePointerCapture = vi.fn((pointerId: number) => capturedPointers.delete(pointerId));
    Object.defineProperties(carousel, {
      setPointerCapture: { value: setPointerCapture },
      hasPointerCapture: { value: hasPointerCapture },
      releasePointerCapture: { value: releasePointerCapture },
    });

    const initialTransform = track!.getAttribute("style");
    dispatchPointerEvent(carousel, "pointerdown", {
      button: 0,
      clientX: 100,
      clientY: 100,
      isPrimary: true,
      pointerId: 1,
      pointerType: "mouse",
    });
    dispatchPointerEvent(carousel, "pointermove", {
      clientX: 130,
      clientY: 102,
      isPrimary: true,
      pointerId: 1,
      pointerType: "mouse",
    });

    expect(setPointerCapture).toHaveBeenCalledWith(1);
    expect(track!.getAttribute("style")).not.toBe(initialTransform);

    dispatchPointerEvent(carousel, "pointerup", {
      button: 0,
      clientX: 130,
      clientY: 102,
      isPrimary: true,
      pointerId: 1,
      pointerType: "mouse",
    });
    expect(releasePointerCapture).toHaveBeenCalledWith(1);
  });

  it("does not interrupt a slide snap when the pointer leaves", () => {
    render(<FeaturedVillages villages={seed.villages.slice(0, 2)} />);

    const carousel = screen.getByRole("region", { name: "Jelajahi desa pilihan" });
    const shell = carousel.parentElement;
    const track = carousel.querySelector(".will-change-transform");
    const nextButton = screen.getByRole("button", { name: "Desa berikutnya" });
    expect(shell).not.toBeNull();
    expect(track).not.toBeNull();

    fireEvent.pointerEnter(shell!);
    fireEvent.click(nextButton);
    const initialTrackX = getTrackX(track!);
    fireEvent.pointerLeave(shell!);
    vi.advanceTimersByTime(48);

    expect(Math.abs(getTrackX(track!) - initialTrackX)).toBeGreaterThan(10);
  });
});
