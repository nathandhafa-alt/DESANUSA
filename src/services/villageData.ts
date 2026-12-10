import type {
  ApiNews,
  ApiOpportunity,
  ApiPotential,
  ApiProduct,
  ApiTourism,
  ApiUmkm,
  ApiVillage,
} from "@/services/desanusaService";
import { API_BASE_URL } from "@/lib/api";
import type { News, Opportunity, Potential, Product, Tourism, Umkm, Village } from "@/types";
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

function textItems(value: unknown): string[] {
  return text(value)
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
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
  const storedPath = image
    .replace(/^\/+/, "")
    .replace(/^(?:storage\/app\/public\/|storage\/|public\/|api\/media\/|media\/)/i, "");
  if (
    !/^(tourism|villages|potentials|umkm|products|news|opportunities)\/[a-f0-9-]+\.jpg$/i.test(
      storedPath,
    )
  ) {
    return "";
  }
  return `${API_BASE_URL}/media/${storedPath.split("/").map(encodeURIComponent).join("/")}`;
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
    geography: [
      district && `Kecamatan ${district}`,
      regency && formatRegencyName(regency),
      province,
    ]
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
    mapsUrl: text(village.maps_url),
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

const potentialCategoryLabels: Record<string, string> = {
  agriculture: "Pertanian",
  plantation: "Perkebunan",
  fishery: "Perikanan",
  livestock: "Peternakan",
  natural_resources: "Sumber daya alam",
  local_craft: "Kerajinan lokal",
  culture_tradition: "Budaya dan tradisi",
  human_resources: "Sumber daya manusia",
  education: "Pendidikan",
  other_economy: "Ekonomi lainnya",
};

export function mapApiPotentialToDomain(item: ApiPotential): Potential {
  const category = text(item.category);
  return {
    id: String(item.id),
    villageId: String(item.village_id),
    title: text(item.title) || "Potensi desa",
    category: potentialCategoryLabels[category] || category || "Potensi desa",
    description: text(item.description),
    image: publicImageUrl(item.image),
    location: text(item.location_details) || text(item.village_name),
    condition: text(item.current_condition),
    development: text(item.development_status),
    needs: text(item.development_needs),
  };
}

export function mapApiUmkmToDomain(item: ApiUmkm): Umkm {
  const image = publicImageUrl(item.image);
  return {
    id: String(item.id),
    villageId: String(item.village_id),
    ownerId: item.owner_id == null ? undefined : String(item.owner_id),
    name: text(item.name) || "UMKM",
    category: text(item.category_name) || "UMKM",
    description: text(item.description),
    image,
    address: text(item.address),
    phone: text(item.contact_phone) || text(item.contact_whatsapp),
    owner: text(item.owner_name) || "Pelaku UMKM",
    since: 0,
    lat: numberValue(item.latitude),
    lng: numberValue(item.longitude),
  };
}

export function mapApiProductToDomain(item: ApiProduct): Product {
  return {
    id: String(item.id),
    umkmId: String(item.umkm_id),
    name: text(item.name) || "Produk",
    category: text(item.umkm_name) || "Produk lokal",
    price: numberValue(item.price),
    stock: item.availability_status === "out_of_stock" ? 0 : 1,
    sold: 0,
    description: text(item.description),
    image: publicImageUrl(item.image),
  };
}

export function mapApiOpportunityToDomain(item: ApiOpportunity): Opportunity {
  const potential = textItems(item.potential_summary);
  const estimatedCost = numberValue(item.estimated_cost);

  return {
    id: String(item.id),
    villageId: String(item.village_id),
    title: text(item.title) || "Peluang kemitraan",
    category: text(item.category_name) || "Investasi & Kemitraan",
    cooperation: text(item.cooperation_scheme) || "Kemitraan",
    description: text(item.description),
    image: publicImageUrl(item.image),
    value: estimatedCost > 0 ? `Rp ${estimatedCost.toLocaleString("id-ID")}` : "Belum ditentukan",
    conditions: text(item.current_condition),
    development: text(item.potential_summary),
    needs: textItems(item.needs_summary),
    benefits: potential,
    partnership: text(item.cooperation_scheme),
    documents: [],
    status: item.status === "closed" ? "Ditutup" : "Terbuka",
  };
}

export function mapApiNewsToDomain(item: ApiNews): News {
  const content = text(item.content);

  return {
    id: String(item.id),
    villageId: String(item.village_id),
    title: text(item.title) || "Berita desa",
    category: text(item.category_name) || "Berita Desa",
    excerpt: text(item.summary) || content.slice(0, 180),
    content,
    image: publicImageUrl(item.image),
    author: text(item.author_name) || "Tim Desa",
    date: text(item.published_at) || text(item.created_at),
    featured: item.featured === true || numberValue(item.featured) === 1,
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

export function isGoogleMapsUrl(input: string): boolean {
  try {
    const url = new URL(input);
    if (url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase();
    if (host === "maps.app.goo.gl" || host === "goo.gl") return true;
    return /(^|\.)google\.(com|co\.[a-z]{2})$/.test(host) && url.pathname.startsWith("/maps");
  } catch {
    return false;
  }
}

export function villageGoogleMapsUrl(
  village: Pick<Village, "name" | "address" | "district" | "regency" | "lat" | "lng"> &
    Partial<Pick<Village, "mapsUrl">>,
): string {
  if (village.mapsUrl && isGoogleMapsUrl(village.mapsUrl)) return village.mapsUrl;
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
