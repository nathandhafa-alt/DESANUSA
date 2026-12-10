import type { ComponentProps, ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { seed } from "@/data/mock/seed";
import { FeaturedNewsSection } from "@/components/public/FeaturedNewsSection";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    ...props
  }: ComponentProps<"a"> & { to: string; params?: { id: string } }) => (
    <a href={to.replace("$id", params?.id ?? "")} {...props} />
  ),
}));

vi.mock("@/components/common/Photo", () => ({
  Photo: ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
    <img src={src} alt={alt} className={className} />
  ),
}));

describe("FeaturedNewsSection", () => {
  afterEach(cleanup);

  it("uses real news links and changes the blurred background for the focused story", () => {
    const news = seed.news.slice(0, 3);
    const { container } = render(<FeaturedNewsSection items={news} villages={seed.villages} />);

    expect(screen.getByRole("heading", { name: "Berita & kisah dari lapangan" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Semua berita" })).toHaveAttribute("href", "/berita");
    expect(
      screen.getByRole("link", { name: `Baca selengkapnya: ${news[0].title}` }),
    ).toHaveAttribute("href", `/berita/${news[0].id}`);

    const relatedStory = screen.getByRole("link", { name: `Baca berita: ${news[1].title}` });
    expect(relatedStory).toHaveAttribute("href", `/berita/${news[1].id}`);

    const section = screen.getByRole("region", { name: "Kabar Desa" });
    const relatedBackground = container.querySelector('[data-news-background="1"]');
    expect(relatedBackground).toHaveClass("opacity-0");

    fireEvent.pointerEnter(relatedStory);
    expect(relatedBackground).toHaveClass("opacity-100");

    fireEvent.pointerLeave(section);
    expect(relatedBackground).toHaveClass("opacity-0");
  });
});
