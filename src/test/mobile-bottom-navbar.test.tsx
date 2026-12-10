import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MobileBottomNav } from "@/components/navigation/MobileBottomNavbar";

const routerState = vi.hoisted(() => ({ pathname: "/" }));
const scrollState = vi.hoisted(() => ({ scrolled: false }));

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    children,
    onClick,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    to: string;
    params?: { slug: string };
    children: ReactNode;
    onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  }) => (
    <a
      href={to.replace("$slug", params?.slug ?? "")}
      {...props}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
      }}
    >
      {children}
    </a>
  ),
  useRouterState: ({
    select,
  }: {
    select: (state: { location: { pathname: string } }) => unknown;
  }) => select({ location: routerState }),
}));

vi.mock("@/hooks/use-data", () => ({
  useScrolled: () => scrollState.scrolled,
}));

describe("MobileBottomNav", () => {
  beforeEach(() => {
    routerState.pathname = "/";
    scrollState.scrolled = false;
  });

  afterEach(cleanup);

  it("opens a route-linked tray and closes it after selecting an item", () => {
    render(<MobileBottomNav />);

    const nav = screen.getByRole("navigation", { name: "Navigasi bawah seluler" });
    const toggle = screen.getByRole("button", { name: "Beranda — buka menu navigasi" });
    const tray = nav.querySelector("#mobile-navigation-tray");

    expect(tray).not.toBeNull();
    expect(tray).toHaveAttribute("aria-hidden", "true");

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(tray).toHaveAttribute("aria-hidden", "false");

    const links = within(tray!).getAllByRole("link");
    expect(links).toHaveLength(7);
    const investmentLink = within(tray!).getByRole("link", { name: "Investasi" });
    expect(investmentLink).toHaveAttribute("href", "/investasi");

    fireEvent.click(investmentLink);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("uses the village page destinations on village portals and closes on Escape", () => {
    routerState.pathname = "/desa/kedunggede/wisata";
    render(<MobileBottomNav variant="dark" villageSlug="kedunggede" />);

    const nav = screen.getByRole("navigation", { name: "Navigasi bawah seluler" });
    const toggle = screen.getByRole("button", { name: "Wisata — buka menu navigasi" });

    fireEvent.click(toggle);

    const tray = nav.querySelector("#mobile-navigation-tray");
    expect(tray).toHaveAttribute("aria-label", "Navigasi halaman desa");
    expect(within(tray!).getAllByRole("link")).toHaveLength(6);
    expect(within(tray!).queryByRole("link", { name: "Wisata" })).toBeNull();
    expect(within(tray!).getByRole("link", { name: "Profil" })).toHaveAttribute(
      "href",
      "/desa/kedunggede/profil",
    );
    expect(within(tray!).queryByRole("link", { name: "Jelajahi Desa" })).toBeNull();

    fireEvent.keyDown(nav, { key: "Escape" });

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("makes the bar transparent over an overlay hero until the page scrolls", () => {
    const { rerender } = render(<MobileBottomNav overlay />);
    const nav = screen.getByRole("navigation", { name: "Navigasi bawah seluler" });

    expect(nav).toHaveClass("bg-transparent", "border-transparent", "shadow-none");
    expect(nav.querySelector("span")).toHaveClass("text-white");

    scrollState.scrolled = true;
    rerender(<MobileBottomNav overlay />);

    expect(nav).toHaveClass("bg-[#fef8f3]", "border-[#e6e2da]");
    expect(nav.querySelector("span")).toHaveClass("text-[#164a32]");
  });

  it("uses the dark village palette for the navbar and expanded tray", () => {
    routerState.pathname = "/desa/kedunggede";
    render(<MobileBottomNav overlay variant="dark" villageSlug="kedunggede" />);

    const nav = screen.getByRole("navigation", { name: "Navigasi bawah seluler" });
    const toggle = screen.getByRole("button", {
      name: "Beranda Desa — buka menu navigasi",
    });

    expect(nav).toHaveClass("bg-[#1b1b17]", "border-[#2e2d26]");
    expect(nav.querySelector("span")).toHaveClass("text-[#d1b46a]");
    expect(toggle).toHaveClass("bg-[#d1b46a]", "text-[#141411]");

    fireEvent.click(toggle);

    const tray = nav.querySelector("#mobile-navigation-tray");
    expect(tray).toHaveClass("bg-[#141411]", "border-[#2e2d26]");
    expect(within(tray!).getByRole("link", { name: "Investasi" })).toHaveClass("text-[#a39e93]");
  });
});
