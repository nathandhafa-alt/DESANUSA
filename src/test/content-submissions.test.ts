import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { seed } from "@/data/mock/seed";
import { db } from "@/services/store";
import {
  resubmitContentSubmission,
  reviewContentSubmission,
  submitContentSubmission,
} from "@/services/workflows";

const provinceAdmin = seed.users.find((user) => user.role === "provinsi");
const villageAdmin = seed.users.find((user) => user.role === "desa");
const village = seed.villages.find((entry) => entry.id === villageAdmin?.villageId);
const existingTourism = seed.tourism.find((item) => item.villageId === village?.id);

if (!provinceAdmin || !villageAdmin || !village || !existingTourism) {
  throw new Error("Missing role or sample destination required by content-submission tests.");
}

beforeEach(() => db.set(seed));
afterEach(() => db.reset());

describe("province-reviewed tourism and UMKM CRUD", () => {
  it("notifies the province and publishes a new destination only after approval", () => {
    const originalCount = db.list("tourism").length;
    const originalNotificationIds = new Set(
      db.list("notifications").map((notification) => notification.id),
    );
    const submission = submitContentSubmission(villageAdmin, {
      kind: "wisata",
      operation: "create",
      requestNote: "",
      data: {
        name: "Wisata Uji",
        category: "Alam",
        description: "Tujuan wisata untuk pengujian alur persetujuan.",
        image: "data:image/jpeg;base64,dGVzdA==",
        hours: "Setiap hari, 08.00–17.00 WIB",
        ticket: "Rp10.000 / orang",
        facilities: ["Area parkir"],
        accessibility: "Jalan dapat dilalui kendaraan.",
      },
    });

    expect(submission.status).toBe("menunggu-provinsi");
    expect(db.list("tourism")).toHaveLength(originalCount);
    expect(
      db
        .list("notifications")
        .some(
          (notification) =>
            !originalNotificationIds.has(notification.id) &&
            notification.userId === provinceAdmin.id &&
            notification.link === "/dashboard/persetujuan-konten",
        ),
    ).toBe(true);

    expect(reviewContentSubmission(provinceAdmin, submission.id, "approve").status).toBe(
      "disetujui",
    );
    expect(db.list("tourism")).toHaveLength(originalCount + 1);
    expect(db.list("tourism").some((item) => item.id === submission.targetId)).toBe(true);
  });

  it("applies edits and deletions only after province approval", () => {
    const originalName = existingTourism.name;
    const edit = submitContentSubmission(villageAdmin, {
      kind: "wisata",
      operation: "update",
      targetId: existingTourism.id,
      requestNote: "Memperbarui informasi destinasi.",
      data: {
        name: `${originalName} Diperbarui`,
        category: existingTourism.category,
        description: existingTourism.description,
        image: existingTourism.image,
        hours: existingTourism.hours,
        ticket: existingTourism.ticket,
        facilities: existingTourism.facilities,
        accessibility: existingTourism.accessibility,
      },
    });

    expect(db.find("tourism", existingTourism.id)?.name).toBe(originalName);
    reviewContentSubmission(provinceAdmin, edit.id, "approve");
    expect(db.find("tourism", existingTourism.id)?.name).toBe(`${originalName} Diperbarui`);

    const deletion = submitContentSubmission(villageAdmin, {
      kind: "wisata",
      operation: "delete",
      targetId: existingTourism.id,
      requestNote: "Destinasi sudah tidak beroperasi.",
      data: {
        name: `${originalName} Diperbarui`,
        category: existingTourism.category,
        description: existingTourism.description,
        image: existingTourism.image,
        hours: existingTourism.hours,
        ticket: existingTourism.ticket,
        facilities: existingTourism.facilities,
        accessibility: existingTourism.accessibility,
      },
    });
    expect(db.find("tourism", existingTourism.id)).toBeDefined();
    reviewContentSubmission(provinceAdmin, deletion.id, "approve");
    expect(db.find("tourism", existingTourism.id)).toBeUndefined();
  });

  it("requires an uploaded image when submitting a new tourism destination", () => {
    expect(() =>
      submitContentSubmission(villageAdmin, {
        kind: "wisata",
        operation: "create",
        requestNote: "",
        data: {
          name: "Wisata Tanpa Foto",
          category: "Alam",
          description: "Destinasi uji yang belum memiliki foto.",
          image: "kemuning",
          hours: "Setiap hari",
          ticket: "Rp10.000",
          facilities: [],
          accessibility: "Akses kendaraan.",
        },
      }),
    ).toThrow("Foto destinasi wajib diunggah.");
  });

  it("requires a rejection note and lets the village resend corrected data to the province", () => {
    const submission = submitContentSubmission(villageAdmin, {
      kind: "umkm",
      operation: "create",
      requestNote: "",
      data: {
        name: "UMKM Uji",
        category: "Kuliner",
        description: "Usaha untuk pengujian alur.",
        image: "kuliner",
        owner: "Pemilik Uji",
        whatsapp: "08123456789",
        address: village.address,
        since: 2026,
      },
    });

    expect(() => reviewContentSubmission(provinceAdmin, submission.id, "reject")).toThrow(
      "Catatan penolakan wajib diisi.",
    );
    reviewContentSubmission(provinceAdmin, submission.id, "reject", "Mohon lengkapi data alamat.");
    const resubmitted = resubmitContentSubmission(villageAdmin, submission.id, {
      kind: "umkm",
      operation: "create",
      requestNote: "",
      data: {
        name: "UMKM Uji",
        category: "Kuliner",
        description: "Usaha untuk pengujian alur.",
        image: "kuliner",
        owner: "Pemilik Uji",
        whatsapp: "08123456789",
        address: `${village.address}, Jawa Tengah`,
        since: 2026,
      },
    });

    expect(resubmitted.status).toBe("menunggu-provinsi");
    expect(resubmitted.history[resubmitted.history.length - 1]?.status).toBe(
      "Diajukan ulang ke Provinsi",
    );
    expect(db.list("umkm").some((item) => item.id === submission.targetId)).toBe(false);
  });

  it("does not allow a non-provincial admin to approve a destination", () => {
    const countyAdmin = seed.users.find((user) => user.role === "kabupaten");
    const submission = submitContentSubmission(villageAdmin, {
      kind: "wisata",
      operation: "create",
      requestNote: "",
      data: {
        name: "Wisata Belum Disetujui",
        category: "Alam",
        description: "Menunggu persetujuan.",
        image: "data:image/jpeg;base64,dGVzdA==",
        hours: "Setiap hari",
        ticket: "Rp10.000 / orang",
        facilities: [],
        accessibility: "Akses kendaraan.",
      },
    });
    if (!countyAdmin) throw new Error("Missing district admin in seed.");

    expect(() => reviewContentSubmission(countyAdmin, submission.id, "approve")).toThrow(
      "Pengajuan ini hanya dapat ditinjau oleh Admin Provinsi.",
    );
  });
});
