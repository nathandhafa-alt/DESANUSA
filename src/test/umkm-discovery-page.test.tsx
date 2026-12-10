import type { ComponentProps, ReactNode } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { seed } from "@/data/mock/seed";
import { UmkmDiscoveryPage } from "@/components/public/UmkmDiscoveryPage";

const mocks = vi.hoisted(() => ({
  useDb: vi.fn(),
}));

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
  useDb: mocks.useDb,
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

describe("UmkmDiscoveryPage", () => {
  afterEach(() => {
    cleanup();
    mocks.useDb.mockReset();
  });

  it("filters product cards by village and product or seller search", () => {
    mocks.useDb.mockReturnValue(seed);
    render(<UmkmDiscoveryPage />);

    const list = within(screen.getByRole("region", { name: "Daftar produk UMKM" }));
    fireEvent.click(screen.getByRole("button", { name: "Desa Kemuning" }));

    expect(screen.getByText("Menampilkan 8 produk")).toBeTruthy();
    expect(list.getByRole("heading", { name: "Teh Hijau Kemuning 100 g" })).toBeTruthy();
    expect(list.queryByRole("heading", { name: "Manisan Carica 250 ml" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Semua" }));
    fireEvent.change(screen.getByRole("searchbox", { name: "Cari produk UMKM" }), {
      target: { value: "Carica Gemilang Dieng" },
    });

    expect(screen.getByText("Menampilkan 3 produk")).toBeTruthy();
    expect(list.getByRole("heading", { name: "Manisan Carica 250 ml" })).toBeTruthy();
  });

  it("opens real product details with the UMKM profile and WhatsApp links", () => {
    mocks.useDb.mockReturnValue(seed);
    const product = seed.products.find((item) => item.id === "p9")!;
    const shop = seed.umkm.find((item) => item.id === product.umkmId)!;
    const village = seed.villages.find((item) => item.id === shop.villageId)!;
    render(<UmkmDiscoveryPage />);

    fireEvent.click(screen.getAllByRole("button", { name: `Lihat produk ${product.name}` })[0]);

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: product.name })).toBeTruthy();
    expect(within(dialog).getByText(shop.name)).toBeTruthy();
    expect(
      within(dialog).getByText(
        `${village.name.replace(/^Desa\s+/i, "")}, Kabupaten ${village.regency}`,
      ),
    ).toBeTruthy();
    expect(within(dialog).getByRole("link", { name: /Profil UMKM/ })).toHaveAttribute(
      "href",
      `/umkm/${shop.id}`,
    );
    expect(within(dialog).getByRole("link", { name: /Pesan via WhatsApp/ })).toHaveAttribute(
      "href",
      "https://wa.me/6281200000004?text=Halo%20Carica%20Gemilang%20Dieng%2C%20saya%20tertarik%20dengan%20Manisan%20Carica%20250%20ml.",
    );
  });

  it("shows backend UMKM profiles when no product records are available", () => {
    const shop = seed.umkm[0];
    mocks.useDb.mockReturnValue({
      ...seed,
      umkm: [shop],
      products: [],
    });

    render(<UmkmDiscoveryPage />);

    expect(screen.getByText("Menampilkan 1 UMKM")).toBeTruthy();
    const list = within(screen.getByRole("region", { name: "Daftar UMKM" }));
    expect(list.getByRole("heading", { name: shop.name })).toBeTruthy();
    expect(list.getByRole("link", { name: "Lihat profil" })).toHaveAttribute(
      "href",
      `/umkm/${shop.id}`,
    );
    expect(screen.queryByText("Rp")).toBeNull();
  });
});
