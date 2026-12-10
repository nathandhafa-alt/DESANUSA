import { afterEach, describe, expect, it, vi } from "vitest";
import { potentialCrud } from "@/dashboard/adminCrud";
import { API_BASE_URL } from "@/lib/api";
import { VILLAGE_DATA_CHANGED_EVENT } from "@/services/villageData";
import type { User } from "@/types";

describe("admin CRUD persistence", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("saves and archives village potentials through the API and refreshes public data", async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => {
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);
    const onVillageDataChanged = vi.fn();
    window.addEventListener(VILLAGE_DATA_CHANGED_EVENT, onVillageDataChanged);
    const villageAdmin: User = {
      id: "desa-1",
      name: "Admin Desa",
      email: "admin@desa.test",
      password: "",
      role: "desa",
      phone: "",
      active: true,
    };

    try {
      await potentialCrud.create?.(
        {
          title: "Potensi Uji",
          village_id: "12",
          category: "agriculture",
          image: "data:image/jpeg;base64,ZmFrZQ==",
          status: "draft",
        },
        villageAdmin,
      );
      await potentialCrud.archive?.("42");

      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(String(fetchMock.mock.calls[0][0])).toBe(`${API_BASE_URL}/potentials`);
      expect(fetchMock.mock.calls[0][1]?.method).toBe("POST");
      expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toMatchObject({
        title: "Potensi Uji",
        village_id: 12,
      });
      expect(String(fetchMock.mock.calls[1][0])).toBe(`${API_BASE_URL}/potentials/42`);
      expect(fetchMock.mock.calls[1][1]?.method).toBe("DELETE");
      expect(onVillageDataChanged).toHaveBeenCalledTimes(2);
    } finally {
      window.removeEventListener(VILLAGE_DATA_CHANGED_EVENT, onVillageDataChanged);
    }
  });
});
