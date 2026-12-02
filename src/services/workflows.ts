/**
 * Business actions that touch several collections at once (status history, notifications…).
 * In the backend phase each function becomes one API endpoint.
 */
import { db } from "./store";
import type {
  ContentSubmission,
  ContentSubmissionOperation,
  Meeting,
  Proposal,
  ProposalStatus,
  Report,
  ReportStatus,
  TourismSubmissionData,
  UmkmSubmissionData,
  User,
} from "@/types";
import { nowIso, today, uid } from "@/utils/format";

type ContentSubmissionInput = {
  operation: ContentSubmissionOperation;
  targetId?: string;
  requestNote: string;
} & ({ kind: "wisata"; data: TourismSubmissionData } | { kind: "umkm"; data: UmkmSubmissionData });

function notifyProvince(submission: ContentSubmission) {
  db.notify((user) => user.role === "provinsi", {
    title: "Pengajuan destinasi perlu ditinjau",
    text: `${submission.data.name} (${submission.operation}) menunggu persetujuan Provinsi.`,
    link: "/dashboard/persetujuan-konten",
  });
}

function assertEditableTarget(
  villageId: string,
  kind: ContentSubmission["kind"],
  operation: ContentSubmissionOperation,
  targetId: string,
) {
  if (operation === "create") {
    const alreadyExists =
      kind === "wisata" ? db.find("tourism", targetId) : db.find("umkm", targetId);
    if (alreadyExists) throw new Error("ID konten pengajuan sudah digunakan.");
    return;
  }
  const target = kind === "wisata" ? db.find("tourism", targetId) : db.find("umkm", targetId);
  if (!target || target.villageId !== villageId) {
    throw new Error("Konten tidak ditemukan di desa yang menjadi kewenangan akun ini.");
  }
}

function applyApprovedChange(submission: ContentSubmission) {
  const village = db.find("villages", submission.villageId);
  if (!village) throw new Error("Desa pengajuan tidak ditemukan.");
  if (submission.kind === "wisata") {
    if (submission.operation === "create") {
      db.create("tourism", {
        ...submission.data,
        id: submission.targetId,
        villageId: village.id,
        gallery: [submission.data.image],
        lat: village.lat,
        lng: village.lng,
        featured: false,
      });
    } else if (submission.operation === "update") {
      const current = db.find("tourism", submission.targetId);
      if (!current) throw new Error("Destinasi yang akan diperbarui sudah tidak tersedia.");
      db.update("tourism", current.id, {
        ...submission.data,
        gallery: [
          submission.data.image,
          ...current.gallery.filter((image) => image !== submission.data.image),
        ],
      });
    } else {
      if (!db.find("tourism", submission.targetId)) {
        throw new Error("Destinasi yang akan dihapus sudah tidak tersedia.");
      }
      db.remove("tourism", submission.targetId);
    }
    return;
  }

  if (submission.operation === "create") {
    db.create("umkm", {
      ...submission.data,
      id: submission.targetId,
      villageId: village.id,
      lat: village.lat,
      lng: village.lng,
    });
  } else if (submission.operation === "update") {
    const current = db.find("umkm", submission.targetId);
    if (!current) throw new Error("UMKM yang akan diperbarui sudah tidak tersedia.");
    db.update("umkm", current.id, submission.data);
  } else {
    if (!db.find("umkm", submission.targetId))
      throw new Error("UMKM yang akan dihapus sudah tidak tersedia.");
    db.remove("umkm", submission.targetId);
  }
}

function validateSubmissionInput(
  villageId: string,
  input: ContentSubmissionInput,
  targetId: string,
) {
  if (
    input.kind === "wisata" &&
    input.operation === "create" &&
    !input.data.image.startsWith("data:image/")
  ) {
    throw new Error("Foto destinasi wajib diunggah.");
  }
  if (input.operation !== "create" && !input.requestNote.trim()) {
    throw new Error("Jelaskan alasan perubahan atau penghapusan.");
  }
  assertEditableTarget(villageId, input.kind, input.operation, targetId);
  if (
    input.operation !== "create" &&
    db
      .list("contentSubmissions")
      .some(
        (submission) =>
          submission.status === "menunggu-provinsi" &&
          submission.kind === input.kind &&
          submission.targetId === targetId,
      )
  ) {
    throw new Error("Konten ini sudah memiliki pengajuan yang menunggu persetujuan Provinsi.");
  }
}

export function submitContentSubmission(
  actor: User,
  input: ContentSubmissionInput,
): ContentSubmission {
  if (actor.role !== "desa" || !actor.villageId)
    throw new Error("Hanya admin desa dengan desa terdaftar yang dapat mengajukan konten.");
  const village = db.find("villages", actor.villageId);
  if (!village) throw new Error("Desa pada akun admin tidak ditemukan.");
  const targetId =
    input.operation === "create" ? uid(input.kind === "wisata" ? "w" : "u") : input.targetId;
  if (!targetId) throw new Error("Konten yang diajukan tidak valid.");
  validateSubmissionInput(village.id, input, targetId);
  const now = nowIso();
  const submission: ContentSubmission = {
    id: uid("ct"),
    villageId: village.id,
    submittedBy: actor.id,
    submitterName: actor.name,
    operation: input.operation,
    targetId,
    requestNote: input.requestNote.trim(),
    status: "menunggu-provinsi",
    createdAt: now,
    updatedAt: now,
    history: [
      {
        status:
          input.operation === "create"
            ? "Diajukan ke Provinsi"
            : `Pengajuan ${input.operation} dikirim ke Provinsi`,
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        note: input.requestNote.trim() || "Pengajuan destinasi baru dikirim untuk ditinjau.",
        date: now,
      },
    ],
    kind: input.kind,
    data: input.data,
  };
  db.create("contentSubmissions", submission);
  notifyProvince(submission);
  return submission;
}

export function resubmitContentSubmission(
  actor: User,
  id: string,
  input: ContentSubmissionInput,
): ContentSubmission {
  const previous = db.find("contentSubmissions", id);
  if (
    actor.role !== "desa" ||
    !actor.villageId ||
    !previous ||
    previous.status !== "ditolak" ||
    previous.submittedBy !== actor.id ||
    previous.villageId !== actor.villageId ||
    previous.kind !== input.kind ||
    previous.operation !== input.operation
  ) {
    throw new Error("Pengajuan ini tidak dapat diajukan ulang oleh akun Anda.");
  }
  validateSubmissionInput(previous.villageId, input, previous.targetId);
  const now = nowIso();
  const updated: ContentSubmission = {
    ...previous,
    data: input.data,
    requestNote: input.requestNote.trim(),
    status: "menunggu-provinsi",
    updatedAt: now,
    history: [
      ...previous.history,
      {
        status: "Diajukan ulang ke Provinsi",
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        note:
          input.requestNote.trim() || "Pengajuan diperbarui dan dikirim kembali untuk ditinjau.",
        date: now,
      },
    ],
  };
  db.update("contentSubmissions", id, updated);
  notifyProvince(updated);
  return updated;
}

export function reviewContentSubmission(
  actor: User,
  id: string,
  decision: "approve" | "reject",
  note = "",
): ContentSubmission {
  const submission = db.find("contentSubmissions", id);
  if (!submission) throw new Error("Pengajuan tidak ditemukan.");
  if (actor.role !== "provinsi" || submission.status !== "menunggu-provinsi") {
    throw new Error("Pengajuan ini hanya dapat ditinjau oleh Admin Provinsi.");
  }
  if (decision === "reject" && !note.trim()) throw new Error("Catatan penolakan wajib diisi.");
  const nextStatus = decision === "reject" ? "ditolak" : "disetujui";
  const now = nowIso();
  const historyEntry = {
    status: decision === "reject" ? `Ditolak oleh ${actor.role}` : `Disetujui oleh ${actor.role}`,
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    note: note.trim() || "Pengajuan disetujui dan diterapkan ke katalog.",
    date: now,
  };

  if (nextStatus === "disetujui") applyApprovedChange(submission);

  const updated: ContentSubmission = {
    ...submission,
    status: nextStatus,
    updatedAt: now,
    history: [...submission.history, historyEntry],
  };
  db.update("contentSubmissions", id, updated);
  db.notify((user) => user.id === submission.submittedBy, {
    title: decision === "reject" ? "Pengajuan konten ditolak" : "Pengajuan konten disetujui",
    text: `${submission.data.name}: ${historyEntry.note}`,
    link: "/dashboard/pengajuan-konten",
  });

  return updated;
}

export function submitProposal(
  partner: User,
  input: {
    opportunityId: string;
    title: string;
    summary: string;
    budget: string;
    duration: string;
    attachments: string[];
  },
): Proposal {
  const opp = db.find("opportunities", input.opportunityId);
  if (!opp) throw new Error("Peluang tidak ditemukan");
  const now = nowIso();
  const proposal: Proposal = {
    id: uid("pr"),
    ...input,
    villageId: opp.villageId,
    partnerId: partner.id,
    partnerName: partner.name,
    org: partner.org ?? "",
    status: "Diajukan",
    createdAt: now,
    history: [{ status: "Diajukan", date: now, note: "Proposal dikirim melalui DESANUSA." }],
  };
  db.create("proposals", proposal);
  db.notify((u) => u.role === "desa" && u.villageId === opp.villageId, {
    title: "Proposal baru masuk",
    text: `${proposal.org || partner.name} mengajukan "${proposal.title}".`,
    link: `/dashboard/proposal/${proposal.id}`,
  });
  return proposal;
}

const STATUS_NOTE: Record<ProposalStatus, string> = {
  Diajukan: "Proposal dikirim melalui DESANUSA.",
  Ditinjau: "Dokumen sedang ditelaah pemerintah desa.",
  Diskusi: "Desa membuka ruang diskusi dengan mitra.",
  Disetujui: "Proposal disetujui melalui musyawarah desa.",
  Ditolak: "Proposal belum dapat dilanjutkan.",
};

export function setProposalStatus(id: string, status: ProposalStatus, note?: string) {
  const p = db.find("proposals", id);
  if (!p || p.status === status) return;
  const now = nowIso();
  db.update("proposals", id, {
    status,
    history: [...p.history, { status, date: now, note: note?.trim() || STATUS_NOTE[status] }],
  });
  db.notify((u) => u.id === p.partnerId, {
    title: `Proposal ${status.toLowerCase()}`,
    text: `Status "${p.title}" kini ${status}.`,
    link: `/dashboard/pengajuan/${p.id}`,
  });
  if (status === "Disetujui") {
    db.update("opportunities", p.opportunityId, { status: "Dalam Proses" });
    if (!db.list("projects").some((x) => x.proposalId === p.id)) {
      db.create("projects", {
        id: uid("pj"),
        proposalId: p.id,
        villageId: p.villageId,
        partnerId: p.partnerId,
        name: p.title,
        stage: "Perencanaan",
        progress: 5,
        startDate: today(),
        endDate: "",
        milestones: [
          { title: "Penandatanganan kesepakatan", done: false },
          { title: "Penyusunan rencana kerja", done: false },
          { title: "Pelaksanaan", done: false },
          { title: "Serah terima & evaluasi", done: false },
        ],
        updates: [{ date: today(), text: "Proyek dibuat setelah proposal disetujui." }],
      });
    }
  }
}

/** Posts a message into the proposal's private conversation and notifies the other side. */
export function sendMessage(sender: User, proposalId: string, text: string, attachment?: string) {
  const p = db.find("proposals", proposalId);
  if (!p) throw new Error("Proposal tidak ditemukan.");
  const allowed =
    (sender.role === "mitra" && p.partnerId === sender.id) ||
    (sender.role === "desa" && p.villageId === sender.villageId);
  if (!allowed) throw new Error("Anda tidak memiliki akses ke percakapan proposal ini.");
  if (!text.trim()) throw new Error("Pesan tidak boleh kosong.");
  db.create("messages", {
    id: uid("m"),
    proposalId,
    senderId: sender.id,
    senderName: sender.name,
    text: text.trim(),
    createdAt: nowIso(),
    ...(attachment ? { attachment } : {}),
  });
  db.notify(
    (u) =>
      sender.role === "mitra"
        ? u.role === "desa" && u.villageId === p.villageId
        : u.id === p.partnerId,
    {
      title: `Pesan baru dari ${sender.name}`,
      text: text.slice(0, 80),
      link: "/dashboard/komunikasi",
    },
  );
}

export function scheduleMeeting(
  creator: User,
  input: Omit<Meeting, "id" | "status" | "createdBy">,
) {
  const p = db.find("proposals", input.proposalId);
  if (!p) return;
  db.create("meetings", { id: uid("mt"), ...input, status: "Diusulkan", createdBy: creator.id });
  db.notify(
    (u) =>
      creator.role === "mitra"
        ? u.role === "desa" && u.villageId === p.villageId
        : u.id === p.partnerId,
    {
      title: "Usulan pertemuan baru",
      text: `${input.title} — ${input.date}, ${input.time}`,
      link: "/dashboard/pertemuan",
    },
  );
}

export function submitReport(
  citizen: User,
  input: Pick<Report, "type" | "title" | "category" | "description" | "location">,
): Report {
  const now = nowIso();
  const report: Report = {
    id: uid("r"),
    ...input,
    userId: citizen.id,
    userName: citizen.name,
    villageId: citizen.villageId ?? "",
    status: "Diterima",
    response: "",
    createdAt: now,
    history: [
      {
        status: "Diterima",
        date: now,
        note: "Laporan diterima sistem dan diteruskan ke perangkat desa.",
      },
    ],
  };
  db.create("reports", report);
  db.notify((u) => u.role === "desa" && u.villageId === report.villageId, {
    title: `${report.type} warga baru`,
    text: report.title,
    link: `/dashboard/laporan-warga/${report.id}`,
  });
  return report;
}

export function setReportStatus(id: string, status: ReportStatus, note: string) {
  const r = db.find("reports", id);
  if (!r) return;
  db.update("reports", id, {
    status,
    response: note.trim() || r.response,
    history: [
      ...r.history,
      { status, date: nowIso(), note: note.trim() || `Status diubah menjadi ${status}.` },
    ],
  });
  db.notify((u) => u.id === r.userId, {
    title: `Laporan ${status.toLowerCase()}`,
    text: `"${r.title}" kini berstatus ${status}.`,
    link: `/dashboard/laporan/${r.id}`,
  });
}
