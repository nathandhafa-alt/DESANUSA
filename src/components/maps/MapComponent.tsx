import { useEffect, useRef } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";
import { cn } from "@/lib/utils";

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  /** Internal path opened from the popup. */
  href?: string;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * Leaflet + OpenStreetMap map. Leaflet touches `window`, so it is imported inside an effect
 * and never evaluated during SSR.
 */
export function MapComponent({
  markers,
  points,
  className,
  zoom,
  activeId,
  onSelect,
  scrollWheel = false,
}: {
  markers?: MapMarker[];
  points?: Array<{ id: string; name: string; lat: number; lng: number; slug?: string }>;
  className?: string;
  zoom?: number;
  activeId?: string | null;
  onSelect?: (id: string) => void;
  scrollWheel?: boolean;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const layer = useRef<Map<string, Marker>>(new Map());
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const normalizedMarkers: MapMarker[] =
    markers ??
    (points ?? []).map((point) => ({
      id: point.id,
      lat: point.lat,
      lng: point.lng,
      title: point.name,
      href: point.slug ? `/desa/${point.slug}` : undefined,
    }));
  const markersToRender = normalizedMarkers.filter(
    (marker) =>
      Number.isFinite(marker.lat) &&
      Number.isFinite(marker.lng) &&
      marker.lat >= -90 &&
      marker.lat <= 90 &&
      marker.lng >= -180 &&
      marker.lng <= 180 &&
      (marker.lat !== 0 || marker.lng !== 0),
  );
  const key = markersToRender.map((m) => `${m.id}:${m.lat}:${m.lng}`).join("|");

  useEffect(() => {
    let cancelled = false;
    void import("leaflet").then((mod) => {
      const L = mod.default ?? mod;
      if (cancelled || !el.current) return;
      if (!map.current) {
        map.current = L.map(el.current, {
          scrollWheelZoom: scrollWheel,
          attributionControl: true,
        }).setView([-7.3, 110.2], 8);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap contributors",
          maxZoom: 18,
        }).addTo(map.current);
      }
      const m = map.current;
      layer.current.forEach((mk) => mk.remove());
      layer.current.clear();
      markersToRender.forEach((mk) => {
        const marker = L.marker([mk.lat, mk.lng], {
          icon: L.divIcon({
            className: "",
            html: `<div class="map-pin"></div>`,
            iconSize: [18, 18],
            iconAnchor: [9, 9],
          }),
          title: mk.title,
        }).addTo(m);
        marker.bindPopup(
          `<strong>${esc(mk.title)}</strong>${mk.subtitle ? `<br/>${esc(mk.subtitle)}` : ""}${mk.href ? `<br/><a href="${esc(mk.href)}">Lihat detail →</a>` : ""}`,
        );
        marker.on("click", () => {
          onSelectRef.current?.(mk.id);
          if (mk.href) window.location.assign(mk.href);
        });
        layer.current.set(mk.id, marker);
      });
      if (markersToRender.length === 1 && markersToRender[0]) {
        m.setView([markersToRender[0].lat, markersToRender[0].lng], zoom ?? 13);
      } else if (markersToRender.length > 1) {
        m.fitBounds(
          L.latLngBounds(markersToRender.map((x) => [x.lat, x.lng] as [number, number])),
          { padding: [40, 40], maxZoom: zoom ?? 13 },
        );
      }
      setTimeout(() => m.invalidateSize(), 50);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, zoom, scrollWheel]);

  useEffect(() => {
    layer.current.forEach((mk, id) => {
      const pin = mk.getElement()?.querySelector(".map-pin");
      pin?.classList.toggle("is-active", id === activeId);
      if (id === activeId) mk.openPopup();
    });
  }, [activeId, key]);

  useEffect(
    () => () => {
      map.current?.remove();
      map.current = null;
    },
    [],
  );

  return (
    <div
      ref={el}
      className={cn("h-80 w-full overflow-hidden rounded-2xl border border-border", className)}
      role="application"
      aria-label="Peta lokasi"
    />
  );
}
