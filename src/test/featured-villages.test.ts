import { describe, expect, it } from "vitest";
import { seed } from "@/data/mock/seed";
import { getFeaturedVillages, recenterVillageCarouselIndex } from "@/utils/villages";

describe("featured village selection", () => {
  it("uses featured villages when available and limits the carousel to four", () => {
    const selected = getFeaturedVillages(seed.villages);

    expect(selected).toHaveLength(4);
    expect(selected.every((village) => village.featured)).toBe(true);
  });

  it("falls back to available API villages when none are marked featured", () => {
    const villages = seed.villages.slice(0, 3).map((village) => ({
      ...village,
      featured: false,
    }));

    expect(getFeaturedVillages(villages)).toEqual(villages);
  });

  it("returns no carousel items when no villages are available", () => {
    expect(getFeaturedVillages([])).toEqual([]);
  });

  it("recenters at either edge without changing the selected village", () => {
    expect(recenterVillageCarouselIndex(1, 2, 5)).toBe(5);
    expect(recenterVillageCarouselIndex(8, 2, 5)).toBe(4);
  });

  it("keeps selections in the middle copies untouched", () => {
    expect(recenterVillageCarouselIndex(5, 2, 5)).toBe(5);
  });

  it("does not recenter when there is only one village", () => {
    expect(recenterVillageCarouselIndex(0, 1, 5)).toBe(0);
  });
});
