import type { ComponentProps, ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AboutPage } from "@/components/public/AboutPage";

vi.mock("@/layouts/MainLayout", () => ({
  MainLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/common/Photo", () => ({
  Photo: ({ src, alt, className }: ComponentProps<"img">) => (
    <img src={src} alt={alt} className={className} />
  ),
}));

describe("AboutPage", () => {
  afterEach(() => {
    cleanup();
  });

  it("starts the profile video muted and lets the visitor turn sound on", () => {
    render(<AboutPage />);

    const video = screen.getByLabelText("Video profil ekosistem DESANUSA") as HTMLVideoElement;
    expect(video.muted).toBe(true);
    expect(video.getAttribute("src")).toContain("DESANUSA_v2.mp4");

    fireEvent.click(screen.getByRole("button", { name: "Aktifkan suara video" }));

    expect(video.muted).toBe(false);
    expect(screen.getByRole("button", { name: "Bisukan video" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("keeps the three concept pillars selectable", () => {
    render(<AboutPage />);

    const connect = screen.getByRole("button", {
      name: /B\. CONNECT — Menghubungkan Peluang/,
    });
    fireEvent.click(connect);

    expect(connect.getAttribute("aria-pressed")).toBe("true");
  });
});
