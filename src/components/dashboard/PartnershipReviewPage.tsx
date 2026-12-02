import { useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Panel } from "@/components/dashboard/PageHeader";
import { FormTextarea } from "@/components/forms/Fields";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useDb } from "@/services/store";
import { sendMessage, setProposalStatus } from "@/services/workflows";
import type { Proposal, ProposalStatus } from "@/types";
import { messagesForUser, proposalsForUser } from "@/utils/scope";
import { waktu } from "@/utils/format";

const REVIEW_ACTIONS: Partial<Record<ProposalStatus, { status: ProposalStatus; label: string }[]>> =
  {
    Diajukan: [{ status: "Ditinjau", label: "Tandai ditinjau" }],
    Ditinjau: [{ status: "Diskusi", label: "Mulai diskusi" }],
    Diskusi: [
      { status: "Disetujui", label: "Setujui proposal" },
      { status: "Ditolak", label: "Tolak proposal" },
    ],
  };

export function PartnershipReviewPage() {
  const state = useDb();
  const { user } = useAuth();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");

  if (!user || user.role !== "desa") return null;

  const proposals = proposalsForUser(user, state.proposals).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  const selected = proposals.find((proposal) => proposal.id === selectedId) ?? proposals[0];
  const messages = selected
    ? messagesForUser(user, state.proposals, state.messages)
        .filter((message) => message.proposalId === selected.id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    : [];

  function review(proposal: Proposal, status: ProposalStatus) {
    try {
      setProposalStatus(proposal.id, status);
      toast.success(`Status proposal diperbarui menjadi ${status}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Status proposal gagal diperbarui.");
    }
  }

  function send() {
    if (!selected || !messageText.trim()) return;
    try {
      sendMessage(user, selected.id, messageText);
      setMessageText("");
      toast.success("Pesan terkirim ke mitra.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Pesan gagal dikirim.");
    }
  }

  return (
    <>
      <PageHeader
        title="Tinjau & komunikasi kemitraan"
        description="Telaah proposal mitra, perbarui statusnya, dan diskusikan rencana kerja sama secara privat."
      />
      {proposals.length === 0 ? (
        <Panel>
          <p className="text-sm text-muted-foreground">
            Belum ada proposal kemitraan yang masuk ke desa Anda.
          </p>
        </Panel>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.6fr)]">
          <Panel className="h-fit">
            <h2 className="mb-3 font-semibold">Proposal masuk ({proposals.length})</h2>
            <div className="space-y-2">
              {proposals.map((proposal) => (
                <button
                  key={proposal.id}
                  type="button"
                  onClick={() => setSelectedId(proposal.id)}
                  className={`w-full rounded-xl border p-3 text-left transition hover:bg-muted/60 ${
                    selected?.id === proposal.id
                      ? "border-primary bg-secondary/60"
                      : "border-border"
                  }`}
                >
                  <span className="block font-medium">{proposal.title}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {proposal.org || proposal.partnerName} · {proposal.status}
                  </span>
                </button>
              ))}
            </div>
          </Panel>

          {selected && (
            <div className="space-y-5">
              <Panel>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">{selected.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {selected.org || selected.partnerName} · {selected.budget} ·{" "}
                      {selected.duration}
                    </p>
                    <p className="mt-4 whitespace-pre-line text-sm">{selected.summary}</p>
                    {selected.attachments.length > 0 && (
                      <p className="mt-3 text-xs text-muted-foreground">
                        Dokumen: {selected.attachments.join(", ")}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex w-fit rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                    {selected.status}
                  </span>
                </div>
                {(REVIEW_ACTIONS[selected.status] ?? []).length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                    {(REVIEW_ACTIONS[selected.status] ?? []).map((action) => (
                      <Button
                        key={action.status}
                        variant={action.status === "Ditolak" ? "destructive" : "default"}
                        onClick={() => review(selected, action.status)}
                      >
                        {action.label}
                      </Button>
                    ))}
                  </div>
                )}
              </Panel>

              <Panel>
                <div className="mb-4 flex items-center gap-2">
                  <MessageSquare className="size-5 text-primary" />
                  <h2 className="font-semibold">Percakapan dengan mitra</h2>
                </div>
                <div className="mb-4 max-h-80 space-y-3 overflow-y-auto rounded-xl bg-muted/40 p-3">
                  {messages.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      Belum ada pesan. Mulai diskusi dengan mengirim pesan kepada mitra.
                    </p>
                  ) : (
                    messages.map((message) => (
                      <div
                        key={message.id}
                        className={`max-w-[90%] rounded-2xl px-3 py-2 text-sm ${
                          message.senderId === user.id
                            ? "ml-auto bg-primary text-primary-foreground"
                            : "bg-card"
                        }`}
                      >
                        <p className="mb-1 text-xs font-semibold">{message.senderName}</p>
                        <p className="whitespace-pre-line">{message.text}</p>
                        {message.attachment && (
                          <p className="mt-1 text-xs underline">{message.attachment}</p>
                        )}
                        <p className="mt-1 text-right text-[11px] opacity-70">
                          {waktu(message.createdAt)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
                <form
                  className="space-y-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    send();
                  }}
                >
                  <FormTextarea
                    label="Pesan"
                    value={messageText}
                    onChange={(event) => setMessageText(event.target.value)}
                    placeholder="Tulis pesan untuk mitra..."
                    rows={3}
                  />
                  <div className="flex justify-end">
                    <Button type="submit" disabled={!messageText.trim()}>
                      <Send className="size-4" />
                      Kirim pesan
                    </Button>
                  </div>
                </form>
              </Panel>
            </div>
          )}
        </div>
      )}
    </>
  );
}
