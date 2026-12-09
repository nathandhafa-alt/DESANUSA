import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { VillageDataBootstrap } from "@/components/common/VillageDataBootstrap";
import { db, useDb } from "@/services/store";
import { notifyVillageDataChanged } from "@/services/villageData";

const mocks = vi.hoisted(() => ({
  getVillages: vi.fn(),
  getTourism: vi.fn(),
  getUmkms: vi.fn(),
  getProducts: vi.fn(),
  getPotentials: vi.fn(),
  getOpportunities: vi.fn(),
  getNews: vi.fn(),
}));

vi.mock("@/services/desanusaService", () => ({
  desanusaService: mocks,
}));

function HomeContentProbe() {
  const data = useDb();
  const names = [
    ...data.umkm.map((item) => item.name),
    ...data.potentials.map((item) => item.title),
    ...data.opportunities.map((item) => item.title),
    ...data.news.map((item) => item.title),
  ];

  return <output data-testid="home-content">{names.join("|")}</output>;
}

describe("public homepage content bootstrap", () => {
  beforeEach(() => {
    db.reset();
    mocks.getVillages.mockReset().mockResolvedValue([]);
    mocks.getTourism.mockReset().mockResolvedValue([]);
    mocks.getProducts.mockReset().mockResolvedValue([]);
    mocks.getPotentials
      .mockReset()
      .mockResolvedValue([
        { id: 7, village_id: 17, village_name: "Desa Uji", title: "Potensi Terbit", category: "agriculture" },
      ]);
    mocks.getUmkms
      .mockReset()
      .mockResolvedValue([{ id: 1, village_id: 17, name: "UMKM Terbit", image: "umkm/item.jpg" }]);
    mocks.getOpportunities
      .mockReset()
      .mockResolvedValue([{ id: 2, village_id: 17, title: "Peluang Terbit", status: "published" }]);
    mocks.getNews
      .mockReset()
      .mockResolvedValue([
        {
          id: 3,
          village_id: 17,
          title: "Berita Terbit",
          content: "Isi berita",
          status: "published",
        },
      ]);
  });

  it("loads public potentials and refreshes them after content changes", async () => {
    render(
      <>
        <VillageDataBootstrap />
        <HomeContentProbe />
      </>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("home-content").textContent).toBe(
        "UMKM Terbit|Potensi Terbit|Peluang Terbit|Berita Terbit",
      );
    });

    mocks.getPotentials.mockResolvedValueOnce([
      { id: 8, village_id: 17, village_name: "Desa Uji", title: "Potensi Baru", category: "agriculture" },
    ]);
    mocks.getUmkms.mockResolvedValueOnce([
      { id: 4, village_id: 17, name: "UMKM Baru", image: "umkm/item.jpg" },
    ]);
    mocks.getOpportunities.mockResolvedValueOnce([
      { id: 5, village_id: 17, title: "Peluang Baru", status: "published" },
    ]);
    mocks.getNews.mockResolvedValueOnce([
      { id: 6, village_id: 17, title: "Berita Baru", content: "Isi baru", status: "published" },
    ]);

    notifyVillageDataChanged();

    await waitFor(() => {
      expect(screen.getByTestId("home-content").textContent).toBe(
        "UMKM Baru|Potensi Baru|Peluang Baru|Berita Baru",
      );
    });
  });
});
