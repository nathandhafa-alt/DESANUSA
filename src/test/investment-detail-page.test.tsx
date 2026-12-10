import type { ComponentProps, ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { seed } from "@/data/mock/seed";
import { InvestmentDetail } from "@/components/public/PublicDiscoveryPages";

const mocks = vi.hoisted(() => ({
  useDb: vi.fn(),
}));

vi.mock("@/services/store", () => ({
  useDb: mocks.useDb,
}));

vi.mock("@/layouts/MainLayout", () => ({
  MainLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/common/Photo", () => ({
  Photo: ({ src, alt, className }: ComponentProps<"img">) => (
    <img src={src} alt={alt} className={className} />
  ),
}));

describe("InvestmentDetail", () => {
  afterEach(() => {
    cleanup();
    mocks.useDb.mockReset();
  });

  it("shows a description and a clear message when no development needs are listed", () => {
    const opportunity = {
      ...seed.opportunities[0]!,
      title: "Pengembangan Homestay",
      description: "Pengembangan fasilitas homestay milik warga.",
      needs: [],
      status: "Ditutup" as const,
    };
    mocks.useDb.mockReturnValue({
      ...seed,
      opportunities: [opportunity],
    });

    render(<InvestmentDetail id={opportunity.id} />);

    expect(screen.getByText(opportunity.description)).toBeTruthy();
    expect(
      screen.getByText("Belum ada rincian kebutuhan pengembangan yang dicantumkan."),
    ).toBeTruthy();
  });
});
