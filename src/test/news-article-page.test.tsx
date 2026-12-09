import type { ComponentProps, ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { seed } from "@/data/mock/seed";
import { NewsArticlePage } from "@/components/public/NewsArticlePage";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    ...props
  }: ComponentProps<"a"> & { to: string; params?: { slug: string } }) => (
    <a href={to.replace("$slug", params?.slug ?? "")} {...props} />
  ),
}));

vi.mock("@/layouts/MainLayout", () => ({
  MainLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/common/Photo", () => ({
  Photo: ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
    <img src={src} alt={alt} className={className} />
  ),
}));

describe("NewsArticlePage", () => {
  afterEach(cleanup);

  it("renders article data with working list and village portal links", () => {
    const item = seed.news[0];
    const village = seed.villages.find((entry) => entry.id === item.villageId);

    render(<NewsArticlePage item={item} village={village} />);

    expect(screen.getByRole("heading", { name: item.title, level: 1 })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Keterangan" })).toBeTruthy();
    expect(screen.getByText(item.excerpt)).toBeTruthy();
    expect(screen.getByText(item.author)).toBeTruthy();

    expect(screen.getByRole("link", { name: "Kembali ke daftar berita" })).toHaveAttribute(
      "href",
      "/berita",
    );
    expect(screen.getByRole("link", { name: `Buka Portal ${village?.name}` })).toHaveAttribute(
      "href",
      `/desa/${village?.slug}`,
    );
  });

  it("uses the village palette and routes back to its own news list", () => {
    const item = seed.news[0];
    const village = seed.villages.find((entry) => entry.id === item.villageId);
    const { container } = render(
      <NewsArticlePage item={item} village={village} portalSlug={village?.slug} />,
    );

    expect(container.querySelector("main")).toBeNull();
    expect(container.querySelector("article")).toHaveClass("bg-[#11130f]", "border-[#302d23]");
    expect(screen.getByRole("link", { name: "Kembali ke berita desa" })).toHaveAttribute(
      "href",
      `/desa/${village?.slug}/berita`,
    );
    expect(
      screen.getByRole("link", { name: `Kembali ke berita ${village?.name}` }),
    ).toHaveAttribute("href", `/desa/${village?.slug}/berita`);
  });
});
