import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  apiFetch: vi.fn(),
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
}));

vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return { ...actual, apiFetch: mocks.apiFetch };
});

vi.mock("sonner", () => ({
  toast: { error: mocks.toastError, success: mocks.toastSuccess },
}));

import { AdminContentReviewPage } from "@/components/dashboard/AdminContentReviewPage";

describe("admin news review", () => {
  beforeEach(() => {
    mocks.apiFetch.mockReset().mockResolvedValue({
      success: true,
      data: [
        {
          id: "17",
          type: "berita",
          title: "Berita Desa Uji",
          village_name: "Desa Uji",
          village_id: 3,
          status: "review",
          created_at: "2026-12-09T08:00:00Z",
          content: {
            summary: "Ringkasan berita",
            content: "Isi lengkap berita desa yang akan dipublikasikan.",
          },
        },
      ],
    });
    mocks.toastError.mockReset();
    mocks.toastSuccess.mockReset();
  });

  it("shows the full article before Super Admin approval", async () => {
    render(<AdminContentReviewPage />);

    fireEvent.click(await screen.findByRole("button", { name: /Tinjau/ }));

    await waitFor(() => {
      expect(screen.getByText("Isi lengkap berita desa yang akan dipublikasikan.")).toBeVisible();
    });
  });
});
