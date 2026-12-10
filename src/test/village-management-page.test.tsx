import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/dashboard/DatabaseCrudPage", () => ({
  DatabaseCrudPage: ({ config }: { config: { title: string } }) => <p>{config.title}</p>,
}));

import { VillageManagementPage } from "@/components/dashboard/VillageManagementPage";

describe("Super Admin village management", () => {
  it("keeps village profile management inside the village management page", () => {
    render(<VillageManagementPage />);

    expect(screen.getByRole("tab", { name: "Data Desa" })).toHaveAttribute("aria-selected", "true");
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Profil Publik" }), { button: 0 });
    expect(screen.getByText("Profil Desa")).toBeVisible();
  });
});
