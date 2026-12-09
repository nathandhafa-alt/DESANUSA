import type { ComponentProps, ReactNode } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { seed } from "@/data/mock/seed";
import { TourismDiscoveryPage } from "@/components/public/TourismDiscoveryPage";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    ...props
  }: ComponentProps<"a"> & { to: string; params?: { id: string } }) => (
    <a href={to.replace("$id", params?.id ?? "")} {...props} />
  ),
}));

vi.mock("@/services/store", () => ({
  useDb: () => seed,
}));

vi.mock("@/layouts/MainLayout", () => ({
  MainLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/common/Photo", () => ({
  Photo: ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
    <img src={src} alt={alt} className={className} />
  ),
}));

vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ open, children }: { open: boolean; children: ReactNode }) =>
    open ? <>{children}</> : null,
  DialogContent: ({ children, ...props }: ComponentProps<"div">) => (
    <div role="dialog" aria-modal="true" {...props}>
      {children}
    </div>
  ),
  DialogTitle: ({ children, ...props }: ComponentProps<"h2">) => <h2 {...props}>{children}</h2>,
  DialogDescription: ({ children, ...props }: ComponentProps<"p">) => <p {...props}>{children}</p>,
}));

describe("TourismDiscoveryPage", () => {
  afterEach(cleanup);

  it("filters destination cards by category and search query", () => {
    render(<TourismDiscoveryPage />);

    const categoryItems = seed.tourism.filter((item) => item.category === "Alam");
    fireEvent.click(screen.getByRole("button", { name: "Wisata Alam" }));

    expect(screen.getByText(`Menampilkan ${categoryItems.length} wisata`)).toBeTruthy();
    const list = within(screen.getByRole("region", { name: "Daftar wisata" }));
    expect(list.getByRole("heading", { name: categoryItems[0].name })).toBeTruthy();
    expect(
      list.queryByRole("heading", {
        name: seed.tourism.find((item) => item.category !== "Alam")?.name,
      }),
    ).toBeNull();

    const search = screen.getByRole("searchbox", {
      name: "Cari wisata",
    });
    fireEvent.click(screen.getByRole("button", { name: "Semua" }));
    fireEvent.change(search, { target: { value: "Kebun Teh Kemuning" } });

    expect(screen.getByText("Menampilkan 1 wisata")).toBeTruthy();
    expect(list.getByRole("heading", { name: "Kebun Teh Kemuning" })).toBeTruthy();
  });

  it("opens real destination details with ticket, location, and route links", () => {
    const featured = seed.tourism.find((item) => item.featured)!;
    const village = seed.villages.find((item) => item.id === featured.villageId)!;
    render(<TourismDiscoveryPage />);

    fireEvent.click(screen.getAllByRole("button", { name: `Lihat detail ${featured.name}` })[0]);

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: featured.name })).toBeTruthy();
    expect(within(dialog).getByText(featured.ticket)).toBeTruthy();
    expect(within(dialog).getByText(`${village.name}, Kabupaten ${village.regency}`)).toBeTruthy();
    expect(within(dialog).getByRole("link", { name: /Buka rute/ })).toHaveAttribute(
      "href",
      `https://www.google.com/maps/search/?api=1&query=${featured.lat},${featured.lng}`,
    );
    expect(within(dialog).getByRole("link", { name: /Detail lengkap/ })).toHaveAttribute(
      "href",
      `/wisata/${featured.id}`,
    );
  });
});
