import { describe, expect, it } from "vitest";
import { seed } from "@/data/mock/seed";
import { messagesForUser, proposalsForUser, villagesForUser } from "@/utils/scope";

const user = (id: string) => {
  const u = seed.users.find((x) => x.id === id);
  if (!u) throw new Error(`missing demo user ${id}`);
  return u;
};

describe("regional access", () => {
  it("district admin only sees villages of their own district", () => {
    const names = villagesForUser(user("usr-kec"), seed.villages).map((v) => v.id).sort();
    expect(names).toEqual(["candirejo", "wanurejo"]);
  });

  it("province admin sees every village", () => {
    expect(villagesForUser(user("usr-prov"), seed.villages)).toHaveLength(seed.villages.length);
  });
});

describe("private proposal conversations", () => {
  it("a partner never sees conversations of another partner's proposal", () => {
    const seen = messagesForUser(user("usr-mitra2"), seed.proposals, seed.messages);
    expect(seen.map((m) => m.proposalId)).toEqual(["pr2"]);
  });

  it("a partner only gets their own proposals", () => {
    const own = proposalsForUser(user("usr-mitra"), seed.proposals);
    expect(own.every((p) => p.partnerId === "usr-mitra")).toBe(true);
    expect(own.map((p) => p.id).sort()).toEqual(["pr1", "pr3", "pr4"]);
  });
});

describe("sample data", () => {
  it("contains no village outside Central Java (Nglanggeran is excluded)", () => {
    expect(seed.villages.some((v) => /nglanggeran/i.test(v.name))).toBe(false);
  });
});
