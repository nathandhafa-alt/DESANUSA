import { describe, expect, it } from "vitest";
import { whatsappUrl } from "@/utils/whatsapp";

describe("WhatsApp contact links", () => {
  it("normalizes Indonesian local and international numbers", () => {
    expect(whatsappUrl("0812 3456 7890", "Halo")).toBe("https://wa.me/6281234567890?text=Halo");
    expect(whatsappUrl("+62 812-3456-7890")).toBe("https://wa.me/6281234567890");
  });

  it("does not create links for empty or invalid contact values", () => {
    expect(whatsappUrl("")).toBeNull();
    expect(whatsappUrl("bukan nomor")).toBeNull();
  });
});
