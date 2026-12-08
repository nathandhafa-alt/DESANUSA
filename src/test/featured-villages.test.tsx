import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { seed } from "@/data/mock/seed";
import { FeaturedVillages } from "@/components/public/FeaturedVillages";

const mocks = vi.hoisted(() => ({
  carouselApi: {
    off: vi.fn(),
    on: vi.fn(),
    plugins: vi.fn(),
    scrollTo: vi.fn(),
    selectedScrollSnap: vi.fn(() => 0),
  },
  autoScroll: {
    play: vi.fn(),
    stop: vi.fn(),
  },
  autoScrollFactory: vi.fn(),
  useEmblaCarousel: vi.fn(),
}));

vi.mock("embla-carousel-react", () => ({
  default: mocks.useEmblaCarousel,
}));

vi.mock("embla-carousel-auto-scroll", () => ({
  default: mocks.autoScrollFactory,
}));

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
    mocks.carouselApi.off.mockClear();
    mocks.carouselApi.on.mockClear();
    mocks.carouselApi.plugins.mockReturnValue({ autoScroll: mocks.autoScroll });
    mocks.autoScroll.play.mockClear();
    mocks.autoScroll.stop.mockClear();
    mocks.autoScrollFactory.mockReturnValue(mocks.autoScroll);
    mocks.carouselApi.scrollTo.mockClear();
    mocks.useEmblaCarousel.mockReturnValue([vi.fn(), mocks.carouselApi]);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("scrolls continuously at a slow pace and pauses while the carousel is hovered", () => {
    render(<FeaturedVillages villages={seed.villages.slice(0, 2)} />);

    expect(mocks.useEmblaCarousel).toHaveBeenCalledWith(expect.objectContaining({ loop: true }), [
      mocks.autoScroll,
    ]);
    expect(mocks.autoScrollFactory).toHaveBeenCalledWith(
      expect.objectContaining({ speed: 0.6, playOnInit: false }),
    );
    expect(mocks.autoScroll.play).toHaveBeenCalledTimes(1);

    const carousel = screen.getByRole("region", { name: "Jelajahi desa pilihan" });
    const carouselWrapper = carousel.parentElement;
    expect(carouselWrapper).not.toBeNull();

    fireEvent.pointerEnter(carouselWrapper!);
    expect(mocks.autoScroll.stop).toHaveBeenCalled();

    fireEvent.pointerLeave(carouselWrapper!);
    expect(mocks.autoScroll.play).toHaveBeenCalledTimes(2);
  });
});
