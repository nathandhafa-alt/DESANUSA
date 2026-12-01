import type { Message, Proposal, User, Village } from "@/types";

/**
 * Which villages a user may see in their dashboard.
 * Frontend demonstration only — real authorization belongs to the backend.
 */
export function villagesForUser(user: User, villages: Village[]): Village[] {
  switch (user.role) {
    case "kecamatan":
      return villages.filter((v) => v.district === user.district && v.regency === user.regency);
    case "kabupaten":
      return villages.filter((v) => v.regency === user.regency);
    case "provinsi":
    case "super":
      return villages;
    default:
      return villages.filter((v) => v.id === user.villageId);
  }
}

/** Proposals a user takes part in: a partner sees only their own, a village officer only their village's. */
export function proposalsForUser(user: User, proposals: Proposal[]): Proposal[] {
  if (user.role === "mitra") return proposals.filter((p) => p.partnerId === user.id);
  if (user.role === "desa") return proposals.filter((p) => p.villageId === user.villageId);
  return [];
}

/** Each proposal has its own private conversation, visible only to its partner and its village. */
export function messagesForUser(user: User, proposals: Proposal[], messages: Message[]): Message[] {
  const allowed = new Set(proposalsForUser(user, proposals).map((p) => p.id));
  return messages.filter((m) => allowed.has(m.proposalId));
}

export function scopeLabel(user: User): string {
  switch (user.role) {
    case "kecamatan":
      return `Kecamatan ${user.district ?? ""}`;
    case "kabupaten":
      return `Kabupaten ${user.regency ?? ""}`;
    case "provinsi":
      return "Provinsi Jawa Tengah";
    case "super":
      return "Seluruh platform";
    default:
      return "";
  }
}
