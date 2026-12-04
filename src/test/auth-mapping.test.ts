import { afterEach, describe, expect, it } from "vitest";
import { ApiException, setAuthToken } from "@/lib/api";
import { auth } from "@/hooks/use-auth";
import { mapAuthUser } from "@/services/desanusaService";
import { db } from "@/services/store";

afterEach(() => {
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
});
