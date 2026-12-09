import type { Village } from "@/types";

export function getFeaturedVillages(villages: Village[]): Village[] {
  const featured = villages.filter((village) => village.featured);
  return (featured.length > 0 ? featured : villages).slice(0, 4);
}
