import type { Village } from "@/types";

export function getFeaturedVillages(villages: Village[]): Village[] {
  const featured = villages.filter((village) => village.featured);
  return (featured.length > 0 ? featured : villages).slice(0, 4);
}

export function recenterVillageCarouselIndex(
  index: number,
  villageCount: number,
  repeatCount: number,
): number {
  if (villageCount < 2) return index;

  const middleStart = villageCount * Math.floor(repeatCount / 2);
  if (index < villageCount || index >= villageCount * (repeatCount - 1)) {
    return middleStart + (index % villageCount);
  }

  return index;
}
