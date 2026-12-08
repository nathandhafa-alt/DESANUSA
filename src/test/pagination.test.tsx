import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Pagination } from "@/components/common/Pagination";

describe("pagination", () => {
  it("keeps large page lists compact and shows the visible item range", () => {
    render(
      <Pagination
        page={50}
        pages={1000}
        pageSize={10}
        total={10000}
        onChange={() => undefined}
      />,
    );

    expect(screen.getByText("Menampilkan 491–500 dari 10.000 data")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ke halaman 1" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ke halaman 49" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ke halaman 50" }).getAttribute("aria-current")).toBe(
      "page",
    );
    expect(screen.getByRole("button", { name: "Ke halaman 51" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ke halaman 1000" })).toBeTruthy();
    expect(screen.getAllByText("…")).toHaveLength(2);
  });
});
