import type { ReactNode } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { seed } from "@/data/mock/seed";
import { FeaturedTourism } from "@/components/public/FeaturedTourism";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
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

describe("FeaturedTourism", () => {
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
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(600);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("shows a featured destination and advances to the next one", () => {
    const tourism = seed.tourism.slice(0, 2);
    render(<FeaturedTourism tourism={tourism} villages={seed.villages} />);

    expect(screen.getByRole("heading", { name: tourism[0].name })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Lihat destinasi/ }).getAttribute("href")).toBe(
      "/wisata/$id",
    );

    fireEvent.click(screen.getByRole("button", { name: "Destinasi berikutnya" }));
    act(() => {
      vi.advanceTimersByTime(16);
    });

    expect(screen.getByRole("heading", { name: tourism[1].name })).toBeTruthy();
  });
});
