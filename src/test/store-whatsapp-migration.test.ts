import { afterEach, describe, expect, it, vi } from "vitest";

describe("cached UMKM WhatsApp migration", () => {
  afterEach(() => {
    localStorage.removeItem("desanusa-db-v2");
    vi.resetModules();
  });

  it("moves legacy phone values to WhatsApp in cached UMKM data and submissions", async () => {
    localStorage.setItem(
      "desanusa-db-v2",
      JSON.stringify({
        umkm: [{ id: "umkm-1", phone: "08123456789" }],
        contentSubmissions: [
          {
            id: "submission-1",
            kind: "umkm",
            data: { phone: "08123456789" },
          },
        ],
      }),
    );
    vi.resetModules();

    const { db } = await import("@/services/store");
    const business = db.list("umkm")[0];
    const submission = db.list("contentSubmissions")[0];

    expect(business).toMatchObject({ whatsapp: "08123456789" });
    expect(business).not.toHaveProperty("phone");
    expect(submission).toMatchObject({
      data: { whatsapp: "08123456789" },
    });
  });
});
