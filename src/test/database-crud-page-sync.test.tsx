import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DatabaseCrudConfig, DatabaseCrudRow } from "@/components/dashboard/DatabaseCrudPage";

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  user: {
    id: "super-1",
    name: "Super Admin",
    email: "super@example.test",
    password: "",
    role: "super" as const,
    phone: "",
    active: true,
  },
}));

vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({ user: mocks.user }),
}));

import { DatabaseCrudPage } from "@/components/dashboard/DatabaseCrudPage";

let serverRows: DatabaseCrudRow[] = [];

const config: DatabaseCrudConfig = {
  title: "UMKM",
  description: "Daftar UMKM",
  singular: "UMKM",
  columns: [{ key: "name", label: "Nama", render: (row) => String(row.name ?? "") }],
  searchText: (row) => String(row.name ?? ""),
  fields: () => [],
  list: () => mocks.list(),
  canCreate: () => false,
};

describe("DatabaseCrudPage synchronization", () => {
  beforeEach(() => {
    serverRows = [{ id: "1", name: "UMKM awal" }];
    mocks.list.mockReset().mockImplementation(async () => serverRows);
  });

  afterEach(() => {
    cleanup();
  });

  it("reloads server data when the admin page regains focus", async () => {
    render(<DatabaseCrudPage config={config} />);
    expect(await screen.findByText("UMKM awal")).toBeVisible();

    serverRows = [
      { id: "1", name: "UMKM awal" },
      { id: "2", name: "UMKM desa terbaru" },
    ];
    act(() => {
      window.dispatchEvent(new Event("focus"));
    });

    expect(await screen.findByText("UMKM desa terbaru")).toBeVisible();
    await waitFor(() => expect(mocks.list).toHaveBeenCalledTimes(2));
  });
});
