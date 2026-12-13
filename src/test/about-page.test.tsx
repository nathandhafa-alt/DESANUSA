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

  it("autoplays the muted profile video in a loop without the video badges", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    render(<AboutPage />);

    const video = screen.getByLabelText("Video profil ekosistem DESANUSA") as HTMLVideoElement;
    expect(video.muted).toBe(true);
    expect(video.autoplay).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.controls).toBe(true);
    expect(play).toHaveBeenCalledOnce();
    expect(video.getAttribute("src")).toContain("DESANUSA_v2.mp4");
    expect(screen.queryByText("Film profil DESANUSA")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /suara video|bisukan video/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Putar video profil DESANUSA" }),
    ).not.toBeInTheDocument();
  });

  it("tracks when the visitor unmutes the video with native controls", () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    render(<AboutPage />);

    const video = screen.getByLabelText("Video profil ekosistem DESANUSA") as HTMLVideoElement;
    video.muted = false;
    fireEvent.volumeChange(video);

    expect(video.muted).toBe(false);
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
