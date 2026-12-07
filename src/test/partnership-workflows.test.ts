import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { seed } from "@/data/mock/seed";
import { db } from "@/services/store";
import { sendMessage, setProposalStatus } from "@/services/workflows";

const villageAdmin = seed.users.find((user) => user.role === "desa");
const provinceAdmin = seed.users.find((user) => user.role === "provinsi");
const proposal = seed.proposals.find((entry) => entry.id === "pr2");

if (!villageAdmin || !provinceAdmin || !proposal) {
  throw new Error("Missing sample accounts or proposal required by partnership tests.");
}

beforeEach(() => db.set(seed));
afterEach(() => db.reset());

describe("village partnership review and communication", () => {
  it("lets a village review its proposal and message its partner", () => {
    const before = db.list("messages").length;
    sendMessage(villageAdmin, proposal.id, "  Mohon kirim jadwal presentasi.  ");

    expect(db.list("messages")).toHaveLength(before + 1);
    expect(db.list("messages")[0]?.text).toBe("Mohon kirim jadwal presentasi.");
    expect(
      db
        .list("notifications")
        .some(
          (notification) =>
            notification.userId === proposal.partnerId &&
            notification.title === `Pesan baru dari ${villageAdmin.name}`,
        ),
    ).toBe(true);

    setProposalStatus(proposal.id, "Ditinjau");
    expect(db.find("proposals", proposal.id)?.status).toBe("Ditinjau");
  });

  it("rejects empty messages and users outside the proposal conversation", () => {
    expect(() => sendMessage(villageAdmin, proposal.id, "  ")).toThrow("Pesan tidak boleh kosong.");
    expect(() => sendMessage(provinceAdmin, proposal.id, "Pesan tidak berwenang")).toThrow(
      "Anda tidak memiliki akses ke percakapan proposal ini.",
    );
  });
});
