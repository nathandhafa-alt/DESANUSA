import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "@/lib/api";
import { villageAccountCrud } from "@/dashboard/adminCrud";
import type { User } from "@/types";

vi.mock("@/lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api")>();
  return { ...actual, apiFetch: vi.fn() };
});

const admin: User = {
  id: "1",
  name: "Super Admin",
  email: "admin@example.com",
  password: "",
  role: "super",
  phone: "",
  active: true,
};

describe("village account options", () => {
  beforeEach(() => {
    vi.mocked(apiFetch).mockReset();
  });

  it("distinguishes villages with the same name by area and village code", async () => {
    vi.mocked(apiFetch).mockResolvedValue({
      success: true,
      data: [
        {
          id: "12",
          name: "Bandingan",
          code: "3301012001",
          province_id: "1",
          district_id: "12",
          district_name: "Kedungreja",
          regency_name: "Cilacap",
          province_name: "Jawa Tengah",
          is_active: true,
          is_connected: false,
        },
        {
          id: "34",
          name: "Bandingan",
          code: "3302022002",
          province_id: "1",
          district_id: "34",
          district_name: "Wangon",
          regency_name: "Banyumas",
          province_name: "Jawa Tengah",
          is_active: true,
          is_connected: false,
        },
      ],
    });

    const fields = villageAccountCrud.fields(admin);
    const provinceField = fields.find((field) => field.name === "province_id");
    const districtField = fields.find((field) => field.name === "district_id");
    const villageField = fields.find((field) => field.name === "village_id");
    if (!provinceField?.loadOptions || !districtField?.loadOptions || !villageField?.loadOptions) {
      throw new Error("Administrative-area options loader is missing.");
    }

    const provinces = await provinceField.loadOptions(admin, {});
    const districts = await districtField.loadOptions(admin, { province_id: "1" });
    const villages = await villageField.loadOptions(admin, { district_id: "12" });

    expect(provinces).toEqual([{ value: "1", label: "Jawa Tengah" }]);
    expect(districts.map((option) => option.label)).toEqual([
      "Kedungreja — Cilacap — Kode 12",
      "Wangon — Banyumas — Kode 34",
    ]);
    expect(villages.map((option) => option.label)).toEqual([
      "Bandingan — Kec. Kedungreja, Cilacap, Jawa Tengah — Kode 3301012001",
    ]);
  });
});
