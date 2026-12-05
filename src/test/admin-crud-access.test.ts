import { describe, expect, it } from "vitest";
import type { Role, User } from "@/types";
import {
  potentialCrud,
  userCrud,
  villageMasterCrud,
  villageStaffCrud,
} from "@/dashboard/adminCrud";

function user(role: Role): User {
  return {
    id: `${role}-1`,
    name: "Test User",
    email: "test@example.test",
    password: "",
    role,
    phone: "",
    active: true,
  };
}

describe("database-backed admin permissions", () => {
  it("allows only Super Admin to create users and master villages", () => {
    expect(userCrud.canCreate?.(user("super"))).toBe(true);
    expect(userCrud.canCreate?.(user("desa"))).toBe(false);
    expect(villageMasterCrud.canCreate?.(user("super"))).toBe(true);
    expect(villageMasterCrud.canCreate?.(user("provinsi"))).toBe(false);
  });

  it("allows village admins to manage scoped content but not create staff accounts", () => {
    expect(potentialCrud.canCreate?.(user("desa"))).toBe(true);
    expect(potentialCrud.canCreate?.(user("kecamatan"))).toBe(false);
    expect(villageStaffCrud.canCreate?.(user("desa"))).toBe(false);
    expect(villageStaffCrud.canEdit?.(user("desa"))).toBe(true);
  });

  it("allows provincial admins to create scoped content without master village or account access", () => {
    expect(potentialCrud.canCreate?.(user("provinsi"))).toBe(true);
    expect(userCrud.canCreate?.(user("provinsi"))).toBe(false);
    expect(villageMasterCrud.canCreate?.(user("provinsi"))).toBe(false);
  });
});
