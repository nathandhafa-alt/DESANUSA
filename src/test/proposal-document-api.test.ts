import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setAuthToken } from "@/lib/api";
import { desanusaService } from "@/services/desanusaService";

describe("proposal document API", () => {
  beforeEach(() => {
    setAuthToken("proposal-test-token");
  });

  afterEach(() => {
    setAuthToken(null);
    vi.unstubAllGlobals();
  });

  it("submits the real document file as multipart form data", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: { id: 21 } }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const file = new File(["%PDF-1.4 document"], "Rencana-Kerja.pdf", {
      type: "application/pdf",
    });

    await desanusaService.submitInvestmentProposal("9", {
      proposal_title: "Kerja sama desa",
      contact_phone: "081234567890",
      support_file: file,
    });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/opportunities/9/submissions");
    expect(init.headers).toBeInstanceOf(Headers);
    expect((init.headers as Headers).get("Authorization")).toBe("Bearer proposal-test-token");
    expect((init.headers as Headers).has("Content-Type")).toBe(false);
    expect(init.body).toBeInstanceOf(FormData);
    expect((init.body as FormData).get("support_file")).toBe(file);
  });

  it("retrieves a proposal document as an authenticated binary response", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("%PDF-1.4 document", {
        status: 200,
        headers: { "Content-Type": "application/pdf" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const document = await desanusaService.getInvestmentDocument("21", "5");

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/submissions/21/documents/5");
    expect((init.headers as Headers).get("Authorization")).toBe("Bearer proposal-test-token");
    expect(document.type).toBe("application/pdf");
    expect(document.size).toBeGreaterThan(0);
  });
});
