import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DashboardMobileNav } from "@/components/dashboard/DashboardMobileNav";
import type { MenuItem } from "@/dashboard/types";
import { Home, MapPin, Store } from "lucide-react";

const navigate = vi.hoisted(() => vi.fn());

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigate,
}));

const items = [
  { key: "ringkasan", label: "Ringkasan", icon: Home },
  { key: "wisata", label: "Destinasi Wisata", icon: MapPin },
  { key: "umkm", label: "UMKM", icon: Store },
  { key: "hidden", label: "Hidden page", icon: Home, hidden: true },
].map((item) => ({ ...item, component: () => null })) as MenuItem[];

describe("DashboardMobileNav", () => {
  afterEach(() => {
    cleanup();
    navigate.mockReset();
  });

  it("shows the current role-based page and navigates from a wheel slot", () => {
    const { container } = render(<DashboardMobileNav items={items} activeKey="wisata" />);

    expect(container.firstElementChild).toHaveClass("bg-transparent");
    expect(container.firstElementChild).not.toHaveClass("shadow-[0_-8px_24px_rgba(15,46,31,0.12)]");
    expect(screen.getByText("Destinasi Wisata")).toBeTruthy();
    expect(screen.getByText("2/3")).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Navigasi dashboard" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "UMKM" }));

    expect(navigate).toHaveBeenCalledWith({
      to: "/dashboard/$page",
      params: { page: "umkm" },
    });
  });

  it("moves through dashboard pages with a mouse wheel", () => {
    const { container } = render(<DashboardMobileNav items={items} activeKey="ringkasan" />);
    const wheel = container.querySelector('[aria-label="Navigasi dashboard"]');

    fireEvent.wheel(wheel!, { deltaY: 20 });

    expect(navigate).toHaveBeenCalledWith({
      to: "/dashboard/$page",
      params: { page: "wisata" },
    });
  });

  it("does not render a disc when there are no visible dashboard pages", () => {
    const { container } = render(
      <DashboardMobileNav items={items.map((item) => ({ ...item, hidden: true }))} activeKey="" />,
    );

    expect(container.firstChild).toBeNull();
  });
});
