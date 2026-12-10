import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/data/mock/images", () => ({
  images: { "hero-jateng": "/fallback.jpg" },
  imgUrl: (src: string | undefined) => src ?? "",
}));

import { Photo } from "@/components/common/Photo";

describe("Photo", () => {
  it("shows a neutral placeholder instead of an unrelated bundled photo when an image fails", () => {
    render(<Photo src="https://api.example.test/media/villages/missing.jpg" alt="Foto desa" />);

    const image = screen.getByRole("img", { name: "Foto desa" });
    expect(image).toHaveAttribute("src", "https://api.example.test/media/villages/missing.jpg");

    fireEvent.error(image);

    expect(screen.getByRole("img", { name: "Foto desa: foto tidak tersedia" })).toHaveTextContent(
      "Foto tidak tersedia",
    );
    expect(screen.queryByRole("img", { name: "Foto desa" })).not.toBeInTheDocument();
  });

  it("does not display any bundled image when the database has no photo", () => {
    render(<Photo src="" alt="Foto UMKM" />);

    expect(screen.getByRole("img", { name: "Foto UMKM: foto tidak tersedia" })).toHaveTextContent(
      "Foto tidak tersedia",
    );
    expect(screen.queryByRole("img", { name: "Foto UMKM" })).not.toBeInTheDocument();
  });
});
