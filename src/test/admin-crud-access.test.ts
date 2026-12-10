import { describe, expect, it } from "vitest";
import type { Role, User } from "@/types";
import {
  potentialCrud,
  opportunityCrud,
  userCrud,
  villageMasterCrud,
  villageProfileCrud,
  villageStaffCrud,
  newsCrud,
  umkmCrud,
} from "@/dashboard/adminCrud";
import { menu as superAdminMenu } from "@/dashboard/menus/super";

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
    expect(villageProfileCrud.canEdit?.(user("desa"))).toBe(true);
    expect(villageProfileCrud.canEdit?.(user("super"))).toBe(true);
  });

  it("gives Super Admin the village content-management screens", () => {
    const keys = superAdminMenu.map((item) => item.key);
    expect(keys).toEqual(
      expect.arrayContaining(["desa", "potensi", "destinasi", "umkm", "peluang", "berita", "staf"]),
    );
    expect(keys).not.toContain("profil-desa");
  });

  it("omits the opportunity category from investment forms", () => {
    expect(opportunityCrud.fields(user("desa")).map((field) => field.name)).not.toContain(
      "investment_category_id",
    );
    expect(
      opportunityCrud.fields(user("desa")).find((field) => field.name === "image"),
    ).toMatchObject({ type: "image", required: true });
    expect(
      opportunityCrud
        .fields(user("desa"), { id: "opportunity-1", image: "opportunities/example.jpg" })
        .find((field) => field.name === "image"),
    ).toMatchObject({ type: "image", required: false });
  });

  it("requires a photo when creating a village potential but allows editing without replacing it", () => {
    const createImageField = potentialCrud
      .fields(user("desa"))
      .find((field) => field.name === "image");
    const editImageField = potentialCrud
      .fields(user("desa"), { id: "potential-1", image: "potentials/123.jpg" })
      .find((field) => field.name === "image");

    expect(createImageField).toMatchObject({ type: "image", required: true });
    expect(editImageField).toMatchObject({ type: "image", required: false });
  });

  it("keeps village accounts in account management and requires one public email", () => {
    const createFields = villageMasterCrud.fields(user("super"));
    const editFields = villageMasterCrud.fields(user("super"), {
      id: "village-1",
      is_connected: 0,
    });

    for (const fields of [createFields, editFields]) {
      expect(fields.filter((field) => field.type === "email")).toHaveLength(1);
      expect(fields.find((field) => field.name === "contact_email")?.required).toBe(true);
      expect(fields.map((field) => field.name)).not.toContain("admin_email");
      expect(fields.map((field) => field.name)).not.toContain("admin_password");
    }
    expect(createFields.find((field) => field.name === "address")?.required).toBe(true);
    expect(createFields.find((field) => field.name === "maps_url")).toMatchObject({
      type: "url",
      required: true,
    });
    expect(editFields.find((field) => field.name === "maps_url")?.required).toBe(false);
  });

  it("requires a village photo on create and when an existing village has no photo", () => {
    const createImage = villageMasterCrud
      .fields(user("super"))
      .find((field) => field.name === "image");
    const editWithoutImage = villageMasterCrud
      .fields(user("super"), { id: "village-1" })
      .find((field) => field.name === "image");
    const editWithImage = villageMasterCrud
      .fields(user("super"), { id: "village-1", image: "villages/photo.jpg" })
      .find((field) => field.name === "image");

    expect(createImage).toMatchObject({ type: "image", required: true });
    expect(editWithoutImage).toMatchObject({ type: "image", required: true });
    expect(editWithImage).toMatchObject({ type: "image", required: false });
  });

  it("requires complete, valid map coordinates for both village forms", () => {
    const values = {
      province_id: "1",
      regency_id: "2",
      district_id: "3",
      address: "Alamat desa",
      contact_email: "kontak@desa.example",
      maps_url: "https://www.google.com/maps/search/?api=1&query=-7.25%2C110.3",
      latitude: "-7.25",
      longitude: "110.3",
      status: "published",
    };
    expect(villageMasterCrud.validate?.(values)).toBeUndefined();
    expect(villageProfileCrud.validate?.(values)).toBeUndefined();
    expect(villageMasterCrud.validate?.({ ...values, longitude: "" })).toContain("wajib diisi");
    expect(villageMasterCrud.validate?.({ ...values, contact_email: "" })).toContain("Email");
    expect(
      villageMasterCrud.validate?.({ ...values, maps_url: "https://example.com/location" }),
    ).toContain("Google Maps");
    expect(villageProfileCrud.validate?.({ ...values, address: "" })).toContain("Alamat");
    expect(villageProfileCrud.validate?.({ ...values, latitude: "-91" })).toContain("Latitude");
  });

  it("allows saving a village profile draft before location details are complete", () => {
    expect(
      villageProfileCrud.validate?.({
        name: "Desa Uji",
        maps_url: "https://www.google.com/maps/search/?api=1&query=-7.25%2C110.3",
        status: "draft",
      }),
    ).toBeUndefined();
  });

  it("allows village admins to create staff accounts only through the staff workflow", () => {
    expect(potentialCrud.canCreate?.(user("desa"))).toBe(true);
    expect(potentialCrud.canCreate?.(user("kecamatan"))).toBe(false);
    expect(villageStaffCrud.canCreate?.(user("desa"))).toBe(true);
    expect(villageStaffCrud.canCreate?.(user("super"))).toBe(true);
    expect(villageStaffCrud.canCreate?.(user("provinsi"))).toBe(false);
    expect(villageStaffCrud.canEdit?.(user("desa"))).toBe(true);
    expect(villageStaffCrud.fields(user("desa")).map((field) => field.name)).not.toContain(
      "village_id",
    );
    expect(villageStaffCrud.fields(user("super")).map((field) => field.name)).toContain(
      "village_id",
    );
    expect(villageStaffCrud.validate).toBeUndefined();
  });

  it("does not require selecting an UMKM owner when admins create a business", () => {
    expect(umkmCrud.fields(user("desa")).map((field) => field.name)).not.toContain("owner_id");
    expect(umkmCrud.fields(user("super")).map((field) => field.name)).not.toContain("owner_id");
  });

  it("keeps a single WhatsApp contact field on UMKM create forms", () => {
    const villageFields = umkmCrud.fields(user("desa")).map((field) => field.name);
    expect(villageFields).not.toContain("umkm_category_id");
    expect(villageFields).toContain("contact_whatsapp");
    expect(villageFields).not.toContain("contact_phone");

    const superAdminFields = umkmCrud.fields(user("super")).map((field) => field.name);
    expect(superAdminFields).toContain("umkm_category_id");
    expect(superAdminFields).toContain("contact_whatsapp");
    expect(superAdminFields).not.toContain("contact_phone");
    expect(
      umkmCrud.fields(user("desa")).find((field) => field.name === "contact_whatsapp"),
    ).toMatchObject({ type: "tel", placeholder: "08... atau +62..." });
  });

  it("requires a photo when creating village news but permits editing without replacing it", () => {
    const createImageField = newsCrud.fields(user("desa")).find((field) => field.name === "image");
    const editImageField = newsCrud
      .fields(user("desa"), { id: "news-1", image: "news/123.jpg" })
      .find((field) => field.name === "image");

    expect(createImageField).toMatchObject({ type: "image", required: true });
    expect(editImageField).toMatchObject({ type: "image", required: false });
  });

  it("allows provincial admins to create scoped content without master village or account access", () => {
    expect(potentialCrud.canCreate?.(user("provinsi"))).toBe(true);
    expect(userCrud.canCreate?.(user("provinsi"))).toBe(false);
    expect(villageMasterCrud.canCreate?.(user("provinsi"))).toBe(false);
  });
});
