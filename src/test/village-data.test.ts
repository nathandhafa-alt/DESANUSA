import { describe, expect, it } from "vitest";
import { emptyDb } from "@/data/emptyDb";
import { seed } from "@/data/mock/seed";
import {
  mapApiProductToDomain,
  mapApiNewsToDomain,
  mapApiOpportunityToDomain,
  mapApiPotentialToDomain,
  mapApiTourismToDomain,
  mapApiUmkmToDomain,
  mapApiVillageToDomain,
  isGoogleMapsUrl,
  parseGoogleMapsCoordinates,
  publicImageUrl,
  villageGoogleMapsUrl,
} from "@/services/villageData";
import { formatRegencyName } from "@/utils/format";

describe("API-backed village data", () => {
  it("starts with empty application records and leaves demo fixtures available", () => {
    expect(emptyDb.villages).toEqual([]);
    expect(emptyDb.users).toEqual([]);
    expect(emptyDb.tourism).toEqual([]);
    expect(emptyDb.products).toEqual([]);
    expect(seed.villages.length).toBeGreaterThan(0);
  });

  it("maps database location and profile fields into stable village routes", () => {
    const village = mapApiVillageToDomain({
      id: 17,
      code: "3301010001",
      name: "Desa Baru",
      district_name: "Kecamatan Satu",
      regency_name: "Kabupaten Contoh",
      province_name: "Jawa Tengah",
      address: "Jalan Desa No. 1",
      maps_url: "https://maps.app.goo.gl/example",
      latitude: "-7.25",
      longitude: "110.4",
      mission: "Misi pertama\nMisi kedua",
    });

    expect(village.slug).toBe("desa-baru-17");
    expect(village.lat).toBe(-7.25);
    expect(village.lng).toBe(110.4);
    expect(village.mapsUrl).toBe("https://maps.app.goo.gl/example");
    expect(village.mission).toEqual(["Misi pertama", "Misi kedua"]);
    expect(villageGoogleMapsUrl(village)).toBe("https://maps.app.goo.gl/example");
    expect(isGoogleMapsUrl("https://www.google.com/maps/place/Desa+Baru")).toBe(true);
    expect(isGoogleMapsUrl("https://example.com/maps/place/Desa+Baru")).toBe(false);
    expect(isGoogleMapsUrl("http://maps.app.goo.gl/example")).toBe(false);
  });

  it("maps approved destinations and stored photos into public tourism cards", () => {
    const destination = mapApiTourismToDomain({
      id: 21,
      village_id: 17,
      name: "Air Terjun Desa",
      category_name: "Alam",
      image: "tourism/7c12f206-6db8-4d12-8d42-6a1350e54283.jpg",
      ticket_price: "5000.00",
      latitude: "-7.25",
      longitude: "110.4",
    });

    expect(destination.id).toBe("21");
    expect(destination.villageId).toBe("17");
    expect(destination.image).toMatch(
      /\/api\/media\/tourism\/7c12f206-6db8-4d12-8d42-6a1350e54283\.jpg$/,
    );
    expect(destination.gallery).toEqual([destination.image]);
    expect(publicImageUrl("data:image/jpeg;base64,ZmFrZQ==")).toBe(
      "data:image/jpeg;base64,ZmFrZQ==",
    );
  });

  it("resolves Laravel media paths without substituting demo image keys", () => {
    const storedPhoto = "villages/7c12f206-6db8-4d12-8d42-6a1350e54283.jpg";
    expect(publicImageUrl(`storage/app/public/${storedPhoto}`)).toMatch(
      /\/api\/media\/villages\/7c12f206-6db8-4d12-8d42-6a1350e54283\.jpg$/,
    );
    expect(publicImageUrl(`/api/media/${storedPhoto}`)).toMatch(
      /\/api\/media\/villages\/7c12f206-6db8-4d12-8d42-6a1350e54283\.jpg$/,
    );
    expect(publicImageUrl("kemuning")).toBe("");
  });

  it("maps approved village potentials into public cards", () => {
    const potential = mapApiPotentialToDomain({
      id: 25,
      village_id: 17,
      village_name: "Desa Baru",
      title: "Kebun Kopi",
      category: "agriculture",
      image: "potentials/7c12f206-6db8-4d12-8d42-6a1350e54283.jpg",
      description: "Potensi pertanian desa.",
      current_condition: "Dikelola warga",
      development_status: "Pengembangan produk lokal",
      development_needs: "Pendampingan usaha",
      location_details: "Dusun Atas",
    });

    expect(potential).toMatchObject({
      id: "25",
      villageId: "17",
      category: "Pertanian",
      image: expect.stringMatching(
        /\/api\/media\/potentials\/7c12f206-6db8-4d12-8d42-6a1350e54283\.jpg$/,
      ),
      development: "Pengembangan produk lokal",
      needs: "Pendampingan usaha",
      location: "Dusun Atas",
    });
  });

  it("maps approved UMKM and stored photos into public listings", () => {
    const item = mapApiUmkmToDomain({
      id: 32,
      village_id: 17,
      owner_id: 8,
      owner_name: "Siti",
      name: "Keripik Desa",
      category_name: "Makanan",
      image: "umkm/7c12f206-6db8-4d12-8d42-6a1350e54283.jpg",
      contact_whatsapp: "08123456789",
    });

    expect(item.villageId).toBe("17");
    expect(item.owner).toBe("Siti");
    expect(item.whatsapp).toBe("08123456789");
    expect(item.image).toMatch(/\/api\/media\/umkm\/7c12f206-6db8-4d12-8d42-6a1350e54283\.jpg$/);
  });

  it("maps products and stored photos into the public catalog", () => {
    const product = mapApiProductToDomain({
      id: 45,
      umkm_id: 32,
      umkm_name: "Keripik Desa",
      name: "Keripik Singkong",
      price: "15000.00",
      availability_status: "available",
      image: "products/7c12f206-6db8-4d12-8d42-6a1350e54283.jpg",
    });

    expect(product.umkmId).toBe("32");
    expect(product.category).toBe("Keripik Desa");
    expect(product.price).toBe(15000);
    expect(product.stock).toBe(1);
    expect(product.image).toMatch(
      /\/api\/media\/products\/7c12f206-6db8-4d12-8d42-6a1350e54283\.jpg$/,
    );
  });

  it("maps published investment opportunities and village news into homepage content", () => {
    const opportunity = mapApiOpportunityToDomain({
      id: 51,
      village_id: 17,
      title: "Kemitraan Agrowisata",
      image: "opportunities/7c12f206-6db8-4d12-8d42-6a1350e54283.jpg",
      category_name: "Pariwisata",
      description: "Pengembangan wisata kebun.",
      current_condition: "Lahan tersedia",
      potential_summary: "Kunjungan wisata meningkat",
      needs_summary: "Pendampingan pemasaran\nPeralatan",
      cooperation_scheme: "Bagi hasil",
      estimated_cost: "1250000.00",
      status: "published",
    });
    const news = mapApiNewsToDomain({
      id: 62,
      village_id: 17,
      title: "Festival Desa",
      summary: "Warga menggelar festival tahunan.",
      content: "Festival berlangsung meriah.",
      image: "news/7c12f206-6db8-4d12-8d42-6a1350e54283.jpg",
      published_at: "2026-12-01T10:00:00.000000Z",
    });

    expect(opportunity).toMatchObject({
      id: "51",
      villageId: "17",
      category: "Pariwisata",
      image: expect.stringMatching(
        /\/api\/media\/opportunities\/7c12f206-6db8-4d12-8d42-6a1350e54283\.jpg$/,
      ),
      value: "Rp 1.250.000",
      needs: ["Pendampingan pemasaran", "Peralatan"],
      status: "Terbuka",
    });
    expect(news).toMatchObject({
      id: "62",
      villageId: "17",
      category: "Berita Desa",
      excerpt: "Warga menggelar festival tahunan.",
      author: "Tim Desa",
      date: "2026-12-01T10:00:00.000000Z",
      image: expect.stringMatching(
        /\/api\/media\/news\/7c12f206-6db8-4d12-8d42-6a1350e54283\.jpg$/,
      ),
    });
  });

  it("extracts coordinates from common Google Maps URLs and rejects invalid points", () => {
    expect(parseGoogleMapsCoordinates("https://maps.google.com/@-7.25,110.4,15z")).toEqual({
      latitude: -7.25,
      longitude: 110.4,
    });
    expect(
      parseGoogleMapsCoordinates("https://www.google.com/maps/place/X/data=!3d-7.2!4d110.5"),
    ).toEqual({ latitude: -7.2, longitude: 110.5 });
    expect(parseGoogleMapsCoordinates("https://maps.google.com/?q=-7.3,110.6")).toEqual({
      latitude: -7.3,
      longitude: 110.6,
    });
    expect(parseGoogleMapsCoordinates("https://maps.google.com/?q=99,220")).toBeNull();
  });

  it("formats Kabupaten/Kota names without duplicating region prefixes", () => {
    expect(formatRegencyName("Kabupaten Banjarnegara")).toBe("Kabupaten Banjarnegara");
    expect(formatRegencyName("Kota Semarang")).toBe("Kota Semarang");
    expect(formatRegencyName("Karanganyar")).toBe("Kabupaten Karanganyar");
  });
});
