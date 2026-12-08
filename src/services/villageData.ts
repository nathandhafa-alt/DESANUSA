import type { ApiTourism, ApiVillage } from "@/services/desanusaService";
import { API_BASE_URL } from "@/lib/api";
import type { Tourism, Village } from "@/types";
import { formatRegencyName } from "@/utils/format";

export const VILLAGE_DATA_CHANGED_EVENT = "desanusa:villages-changed";

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function numberValue(value: unknown): number {
  if (typeof value !== "number" && typeof value !== "string") return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function publicImageUrl(value: unknown): string {
  const image = text(value);
  if (!image) return "";
  if (image.startsWith("data:image/") || /^https?:\/\//i.test(image)) return image;
  if (!/^(tourism|villages)\/[a-f0-9-]+\.jpg$/i.test(image)) return "";
  return `${API_BASE_URL}/media/${image.split("/").map(encodeURIComponent).join("/")}`;
}

function missionItems(value: ApiVillage["mission"]): string[] {
  if (Array.isArray(value)) return value.map(text).filter(Boolean);
  return text(value)
    .split(/\r?\n/)
    .map((item) => item.replace(/^\s*[-*\d.)]+\s*/, "").trim())
    .filter(Boolean);
}

export function mapApiVillageToDomain(village: ApiVillage): Village {
  const id = String(village.id);
  const name = text(village.name) || "Desa";
  const district = text(village.district_name);
  const regency = text(village.regency_name);
  const province = text(village.province_name);
  const lat = numberValue(village.latitude);
  const lng = numberValue(village.longitude);
  const description =
    text(village.description) || text(village.history) || `Informasi resmi ${name}.`;

  return {
    id,
    slug: `${slugify(name) || "desa"}-${slugify(id) || id}`,
    name,
    regency,
    district,
    tagline: text(village.tagline) || `Portal resmi ${name}`,
    description,
    history: text(village.history),
    vision: text(village.vision),
    mission: missionItems(village.mission),
    geography: [district && `Kecamatan ${district}`, regency && formatRegencyName(regency), province]
      .filter(Boolean)
      .join(", "),
    boundaries: { utara: "", selatan: "", timur: "", barat: "" },
    area: village.area == null ? "" : `${numberValue(village.area)} ha`,
    altitude: "",
    population: numberValue(village.population),
    households: 0,
    demographics: [],
    facilities: [],
    government: [],
    image: publicImageUrl(village.image),
    gallery: [],
    lat,
    lng,
    categories: [],
    hasTourism: false,
    address: text(village.address),
    phone: text(village.phone),
    email: text(village.email),
    connected: village.is_connected === true || numberValue(village.is_connected) === 1,
    social: { instagram: "", facebook: "", youtube: "" },
    featured: false,
  };
}

export function mapApiTourismToDomain(destination: ApiTourism): Tourism {
  const image = publicImageUrl(destination.image);
  return {
    id: String(destination.id),
    villageId: String(destination.village_id),
    name: text(destination.name) || "Destinasi wisata",
    category: text(destination.category_name) || "Wisata",
    description: text(destination.description),
    image,
    gallery: image ? [image] : [],
    hours: text(destination.operational_hours),
    ticket: destination.ticket_price == null ? "" : String(destination.ticket_price),
    facilities: [],
    accessibility: text(destination.access_info),
    lat: numberValue(destination.latitude),
    lng: numberValue(destination.longitude),
    featured: false,
  };
}

export function parseGoogleMapsCoordinates(
  input: string,
): { latitude: number; longitude: number } | null {
  const candidates: string[] = [];
  const patternMatches = [
    /@(-?\d{1,2}(?:\.\d+)?),\s*(-?\d{1,3}(?:\.\d+)?)/,
    /!3d(-?\d{1,2}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)/,
  ];

  for (const pattern of patternMatches) {
    const match = input.match(pattern);
    if (match) candidates.push(`${match[1]},${match[2]}`);
  }

  try {
    const url = new URL(input);
    for (const key of ["q", "query", "ll", "center"]) {
      const value = url.searchParams.get(key);
      if (value) candidates.push(value);
    }
  } catch {
    candidates.push(input);
  }

  for (const candidate of candidates) {
    const match = candidate.match(/(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)/);
    if (!match) continue;

    const latitude = Number(match[1]);
    const longitude = Number(match[2]);
    if (
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      Math.abs(latitude) <= 90 &&
      Math.abs(longitude) <= 180
    ) {
      return { latitude, longitude };
    }
  }

  return null;
}

export function villageGoogleMapsUrl(
  village: Pick<Village, "name" | "address" | "district" | "regency" | "lat" | "lng">,
): string {
  const hasCoordinates =
    Number.isFinite(village.lat) &&
    Number.isFinite(village.lng) &&
    (village.lat !== 0 || village.lng !== 0);
  const query = hasCoordinates
    ? `${village.lat},${village.lng}`
    : [village.address, village.name, village.district, village.regency]
        .map(text)
        .filter(Boolean)
        .join(", ");

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function notifyVillageDataChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(VILLAGE_DATA_CHANGED_EVENT));
  }
}
