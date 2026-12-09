import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/data/mock/images", () => ({
  images: { "hero-jateng": "/fallback.jpg" },
  imgUrl: (src: string | undefined) => src ?? "/fallback.jpg",
}));

import { Photo } from "@/components/common/Photo";

describe("Photo", () => {
  it("shows a bundled fallback when an image URL fails to load", () => {
    render(<Photo src="https://api.example.test/media/villages/missing.jpg" alt="Foto desa" />);

    const image = screen.getByRole("img", { name: "Foto desa" });
    expect(image).toHaveAttribute("src", "https://api.example.test/media/villages/missing.jpg");

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", "/fallback.jpg");
  });
});
