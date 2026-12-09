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

  it("scrolls continuously at a slow pace and pauses while the carousel is hovered", () => {
    render(<FeaturedVillages villages={seed.villages.slice(0, 2)} />);

    const carousel = screen.getByRole("region", { name: "Jelajahi desa pilihan" });
    const carouselWrapper = carousel.parentElement;
    expect(carouselWrapper).not.toBeNull();
    const track = carousel.querySelector(".will-change-transform");
    expect(track).not.toBeNull();

    const initialTransform = track!.getAttribute("style");
    vi.advanceTimersByTime(48);
    expect(track!.getAttribute("style")).not.toBe(initialTransform);

    fireEvent.pointerEnter(carouselWrapper!);
    const pausedTransform = track!.getAttribute("style");
    vi.advanceTimersByTime(200);
    expect(track!.getAttribute("style")).toBe(pausedTransform);

    fireEvent.pointerLeave(carouselWrapper!);
    vi.advanceTimersByTime(48);
    expect(track!.getAttribute("style")).not.toBe(pausedTransform);
  });
});
