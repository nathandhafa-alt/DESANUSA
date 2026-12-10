import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getInvestmentSubmissions: vi.fn(),
  getInvestmentDocument: vi.fn(),
}));

vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({ user: { id: "8", name: "Admin Desa", role: "desa" } }),
}));

vi.mock("@/services/desanusaService", () => ({
  desanusaService: {
    getInvestmentSubmissions: mocks.getInvestmentSubmissions,
    getInvestmentDocument: mocks.getInvestmentDocument,
  },
}));

import { InvestmentProposalReviewPage } from "@/components/dashboard/InvestmentProposalReviewPage";

describe("investment proposal documents", () => {
  beforeEach(() => {
    mocks.getInvestmentSubmissions.mockReset().mockResolvedValue([
      {
        id: "31",
        investment_opportunity_id: "5",
        village_id: "2",
        proposal_title: "Kerja sama homestay",
        contact_phone: "081234567890",
        status: "submitted",
        submitted_at: "2026-12-10T08:00:00Z",
        opportunity_title: "Pengembangan homestay",
        village_name: "Desa Pandak",
        organization_name: "Investor Uji",
        description: "Rencana kerja sama pengembangan desa.",
        financing_plan: "Rp20.000.000",
        execution_plan: "2 hari",
        documents: [{ id: "12", file_name: "Rencana-Kerja.pdf", file_size: 1200 }],
      },
    ]);
    mocks.getInvestmentDocument
      .mockReset()
      .mockResolvedValue(new Blob(["%PDF-1.4 dokumen uji"], { type: "application/pdf" }));
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: vi.fn(() => "blob:proposal-document"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: vi.fn(),
    });
  });

  it("opens the stored PDF using the authenticated document endpoint", async () => {
    render(<InvestmentProposalReviewPage />);

    fireEvent.click(await screen.findByRole("button", { name: "Buka Rencana-Kerja.pdf" }));

    expect(await screen.findByTitle("Rencana-Kerja.pdf")).toHaveAttribute(
      "src",
      "blob:proposal-document",
    );
    expect(mocks.getInvestmentDocument).toHaveBeenCalledWith("31", "12");
    expect(screen.getByRole("link", { name: /Unduh dokumen/ })).toHaveAttribute(
      "href",
      "blob:proposal-document",
    );
  });
});
