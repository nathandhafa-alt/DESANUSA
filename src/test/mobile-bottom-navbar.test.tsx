import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MobileBottomNav } from "@/components/navigation/MobileBottomNavbar";

const routerState = vi.hoisted(() => ({ pathname: "/", navigate: vi.fn() }));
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
  useNavigate: () => routerState.navigate,
}));

vi.mock("@/hooks/use-data", () => ({
  useScrolled: () => scrollState.scrolled,
}));

describe("MobileBottomNav", () => {
  beforeEach(() => {
    routerState.pathname = "/";
    routerState.navigate.mockReset();
    scrollState.scrolled = false;
  });

  afterEach(cleanup);

  it("opens a route-linked tray and closes it after selecting an item", () => {
    render(<MobileBottomNav />);

    const nav = screen.getByRole("navigation", { name: "Navigasi bawah seluler" });
    const toggle = screen.getByRole("button", { name: "Beranda — buka menu navigasi" });
    const tray = nav.querySelector<HTMLElement>("#mobile-navigation-tray");
    const rightTray = nav.querySelector<HTMLElement>("#mobile-navigation-tray-right");

    expect(tray).not.toBeNull();
    expect(tray).toHaveAttribute("aria-hidden", "true");
    expect(rightTray).toHaveAttribute("aria-hidden", "true");
    expect(toggle).toHaveClass("left-1/2", "-translate-x-1/2", "size-[54px]");
    expect(nav.querySelector(":scope > div")).toHaveClass(
      "h-[calc(60px_+_env(safe-area-inset-bottom))]",
    );

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(tray).toHaveAttribute("aria-hidden", "false");
    expect(rightTray).toHaveAttribute("aria-hidden", "false");

    const links = [
      ...within(tray!).getAllByRole("link"),
      ...within(rightTray!).getAllByRole("link"),
    ];
    expect(links).toHaveLength(7);
    const investmentLink = screen.getByRole("link", { name: "Investasi" });
    expect(investmentLink).toHaveAttribute("href", "/investasi");

    fireEvent.click(investmentLink);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("navigates to the main homepage when the center icon is double-clicked", () => {
    routerState.pathname = "/umkm";
    render(<MobileBottomNav />);

    fireEvent.doubleClick(screen.getByRole("button", { name: "UMKM — buka menu navigasi" }));

    expect(routerState.navigate).toHaveBeenCalledWith({ to: "/" });
  });

  it("uses the village page destinations on village portals and closes on Escape", () => {
    routerState.pathname = "/desa/kedunggede/wisata";
    render(<MobileBottomNav variant="dark" villageSlug="kedunggede" />);

    const nav = screen.getByRole("navigation", { name: "Navigasi bawah seluler" });
    const toggle = screen.getByRole("button", { name: "Wisata — buka menu navigasi" });

    fireEvent.click(toggle);

    const leftTray = nav.querySelector<HTMLElement>("#mobile-navigation-tray");
    const rightTray = nav.querySelector<HTMLElement>("#mobile-navigation-tray-right");
    expect(leftTray).toHaveAttribute("aria-label", "Navigasi halaman desa");
    expect([
      ...within(leftTray!).getAllByRole("link"),
      ...within(rightTray!).getAllByRole("link"),
    ]).toHaveLength(6);
    expect(screen.queryByRole("link", { name: "Wisata" })).toBeNull();
    expect(screen.getByRole("link", { name: "Profil" })).toHaveAttribute(
      "href",
      "/desa/kedunggede/profil",
    );
    expect(screen.queryByRole("link", { name: "Jelajahi Desa" })).toBeNull();

    fireEvent.keyDown(nav, { key: "Escape" });

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("makes the bar transparent over an overlay hero until the page scrolls", () => {
    const { rerender } = render(<MobileBottomNav overlay />);
    const nav = screen.getByRole("navigation", { name: "Navigasi bawah seluler" });
    const toggle = screen.getByRole("button", { name: "Beranda — buka menu navigasi" });

    expect(nav).toHaveClass("bg-transparent", "border-transparent", "shadow-none");
    expect(toggle).toHaveClass("text-white");

    scrollState.scrolled = true;
    rerender(<MobileBottomNav overlay />);

    expect(nav).toHaveClass("bg-[#fef8f3]", "border-[#e6e2da]");
    expect(toggle).toHaveClass("text-white");
  });

  it("uses the dark village palette for the navbar and expanded tray", () => {
    routerState.pathname = "/desa/kedunggede";
    render(<MobileBottomNav overlay variant="dark" villageSlug="kedunggede" />);

    const nav = screen.getByRole("navigation", { name: "Navigasi bawah seluler" });
    const toggle = screen.getByRole("button", {
      name: "Beranda Desa — buka menu navigasi",
    });

    expect(nav).toHaveClass("bg-[#1b1b17]", "border-[#2e2d26]");
    expect(toggle).toHaveClass("bg-[#d1b46a]", "text-[#141411]");

    fireEvent.click(toggle);

    const leftTray = nav.querySelector("#mobile-navigation-tray");
    const rightTray = nav.querySelector("#mobile-navigation-tray-right");
    expect(leftTray).toHaveClass("bg-[#141411]", "border-[#2e2d26]");
    expect(rightTray).toHaveClass("bg-[#141411]", "border-[#2e2d26]");
    expect(screen.getByRole("link", { name: "Investasi" })).toHaveClass("text-[#a39e93]");
  });
});
