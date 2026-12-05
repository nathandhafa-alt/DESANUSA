import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiException, getAuthToken, setAuthToken } from "@/lib/api";
import { auth } from "@/hooks/use-auth";
import { mapAuthUser } from "@/services/desanusaService";
import { db } from "@/services/store";

afterEach(() => {
  vi.unstubAllGlobals();
  db.reset();
  setAuthToken(null);
});

describe("Laravel authentication mapping", () => {
  it("maps an administrative Laravel role into an active dashboard session", () => {
    const user = mapAuthUser({
      id: 42,
      name: "Admin Desa",
      email: "admin@example.test",
      role: { name: "Admin Desa" },
      village_id: 7,
    });

    auth.loginWithUser(user);

    expect(db.get().sessionUserId).toBe("42");
    expect(db.list("users").find((entry) => entry.id === "42")).toMatchObject({
      name: "Admin Desa",
      role: "desa",
      villageId: "7",
      active: true,
    });
  });

  it("rejects accounts with a role that the dashboard cannot render", () => {
    expect(() =>
      mapAuthUser({
        id: 1,
        name: "Unknown",
        email: "unknown@example.test",
        role: "unmapped",
      }),
    ).toThrow(ApiException);
  });

  it("registers new users through the API and keeps the returned database identity", async () => {
    const fetchMock = vi.fn<typeof fetch>(
      async () =>
        new Response(
          JSON.stringify({
            success: true,
            message: "Registrasi berhasil.",
            data: {
              token: "registered-token",
              user: {
                id: 45,
                name: "UMKM Baru",
                email: "umkm@example.test",
                phone: "08123456789",
                is_active: true,
              },
              roles: ["umkm_owner"],
              assignments: [{ village_id: 23 }],
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const user = await auth.register({
      name: "UMKM Baru",
      email: "umkm@example.test",
      password: "password123",
      phone: "08123456789",
      role: "umkm",
      villageId: "23",
    });

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toMatchObject({
      role: "umkm_owner",
      village_id: 23,
      password_confirmation: "password123",
    });
    expect(user).toMatchObject({
      id: "45",
      role: "umkm",
      villageId: "23",
      password: "",
    });
    expect(db.get().sessionUserId).toBe("45");
    expect(getAuthToken()).toBe("registered-token");
  });
});
