import { useEffect, useState } from "react";
import { useDb } from "@/services/store";

export function useVillage(id: string | undefined) {
  return useDb().villages.find((v) => v.id === id);
}

export function useVillageBySlug(slug: string) {
  const villages = useDb().villages;
  return villages.find((v) => v.slug === slug) ?? villages.find((v) => slug.endsWith(`-${v.id}`));
}

/** True after the first client render; use to gate UI that depends on localStorage. */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export function useScrolled(threshold = 24) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > threshold);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [threshold]);
  return scrolled;
}
