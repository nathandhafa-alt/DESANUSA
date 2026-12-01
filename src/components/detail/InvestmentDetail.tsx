import { Link, useNavigate } from "@tanstack/react-router";
import { Banknote, Check, Download, FileText, Handshake, Info, MapPin } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { InfoRow } from "@/components/cards";
import { Modal } from "@/components/common/Modal";
import { PageHero } from "@/components/common/PageHero";
import { Reveal } from "@/components/common/Reveal";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ProposalForm } from "@/components/forms/ProposalForm";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useDb } from "@/services/store";
import type { Opportunity } from "@/types";
import { ROLE_LABEL } from "@/utils/roles";

export const INVEST_DISCLAIMER =
  "DESANUSA memfasilitasi penemuan peluang dan alur kemitraan antara desa dan mitra. Platform ini bukan lembaga yang memberikan otorisasi atau izin investasi secara hukum. Seluruh kesepakatan resmi dibuat langsung dengan pemerintah desa sesuai peraturan perundang-undangan.";

/** Opportunity detail with the "Ajukan Minat" proposal flow. */
export function InvestmentDetail({ item, portal }: { item: Opportunity; portal?: string }) {
  const s = useDb();
  const { user, loginAs } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const village = s.villages.find((v) => v.id === item.villageId);
  const mine = user ? s.proposals.filter((p) => p.opportunityId === item.id && p.partnerId === user.id) : [];
  const crumbs = portal
    ? [{ label: village?.name ?? "Desa", href: `/desa/${portal}` }, { label: "Investasi", href: `/desa/${portal}/investasi` }, { label: item.title }]
    : [{ label: "Beranda", href: "/" }, { label: "Investasi", href: "/investasi" }, { label: item.title }];
  const sections = [
    { title: "Kondisi desa saat ini", text: item.conditions },
    { title: "Potensi pengembangan", text: item.development },
    { title: "Kemitraan yang dibutuhkan", text: item.partnership },
  ];
  const goStatus = () =>
    portal
      ? void navigate({ to: "/desa/$slug/status", params: { slug: portal } })
      : void navigate({ to: "/dashboard/$page", params: { page: "pengajuan" } });

  return (
    <>
      <PageHero image={item.image} eyebrow={`${item.category} · ${village?.name ?? ""}`} title={item.title} crumbs={crumbs} />
      <div className="container-page grid gap-12 py-14 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <Reveal><p className="text-xl leading-relaxed md:text-2xl">{item.description}</p></Reveal>
          {sections.map((sec) => (
            <Reveal key={sec.title}>
              <h2 className="display mb-3 text-3xl">{sec.title}</h2>
              <p className="leading-relaxed text-muted-foreground">{sec.text}</p>
            </Reveal>
          ))}
          <Reveal className="grid gap-6 md:grid-cols-2">
            {[{ title: "Kebutuhan pengembangan", list: item.needs }, { title: "Potensi manfaat", list: item.benefits }].map((b) => (
              <div key={b.title} className="rounded-2xl border border-border bg-card p-6">
                <h3 className="mb-4 text-lg font-semibold">{b.title}</h3>
                <ul className="space-y-3">
                  {b.list.map((x) => (
                    <li key={x} className="flex gap-3 text-sm text-muted-foreground"><Check className="mt-0.5 size-4 shrink-0 text-gold" />{x}</li>
                  ))}
                </ul>
              </div>
            ))}
          </Reveal>
          <Reveal>
            <h2 className="display mb-4 text-3xl">Dokumen pendukung</h2>
            <ul className="space-y-2">
              {item.documents.map((d) => (
                <li key={d} className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm">
                  <FileText className="size-4 text-gold" />
                  <span className="flex-1">{d}</span>
                  <Button variant="ghost" size="sm" onClick={() => toast.info(`"${d}" adalah dokumen contoh`, { description: "Unduhan dokumen tersedia setelah platform terhubung ke server." })}><Download /> Unduh</Button>
                </li>
              ))}
            </ul>
          </Reveal>
          <div className="flex gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-5 text-sm leading-relaxed text-foreground">
            <Info className="mt-0.5 size-5 shrink-0 text-gold" />
            <p>{INVEST_DISCLAIMER}</p>
          </div>
        </div>
        <aside>
          <div className="sticky top-24 space-y-5 rounded-3xl border border-border bg-card p-6 shadow-soft">
            <StatusBadge status={item.status} />
            <InfoRow icon={Banknote} label="Perkiraan kebutuhan" value={item.value} />
            <InfoRow icon={Handshake} label="Jenis kerja sama" value={item.cooperation} />
            <InfoRow icon={MapPin} label="Lokasi" value={`${village?.name ?? ""}, Kab. ${village?.regency ?? ""}`} />
            {mine.length > 0 ? (
              <div className="rounded-xl bg-muted p-4 text-sm">
                <p className="font-semibold">Anda sudah mengajukan proposal</p>
                <p className="mt-1 text-muted-foreground">Status: {mine[0]?.status}</p>
                <Button className="mt-3 w-full" variant="outline" onClick={goStatus}>Lihat status pengajuan</Button>
              </div>
            ) : (
              <Button size="lg" variant="gold" className="w-full" disabled={item.status !== "Terbuka"} onClick={() => setOpen(true)}>
                {item.status === "Terbuka" ? "Ajukan Minat" : "Peluang tidak menerima pengajuan"}
              </Button>
            )}
            {village && !portal && (
              <Button asChild variant="outline" size="lg" className="w-full"><Link to="/desa/$slug" params={{ slug: village.slug }}>Kunjungi portal {village.name}</Link></Button>
            )}
          </div>
        </aside>
      </div>
      <Modal open={open} onOpenChange={setOpen} title="Ajukan Minat Kemitraan" description={item.title} size="lg">
        {user?.role === "mitra" ? (
          <ProposalForm opportunityId={item.id} onDone={() => { setOpen(false); goStatus(); }} />
        ) : (
          <div className="space-y-4 text-sm">
            <p className="text-muted-foreground">
              {user
                ? `Anda masuk sebagai ${ROLE_LABEL[user.role]}. Pengajuan proposal hanya tersedia untuk akun Investor / Mitra.`
                : "Masuk sebagai Investor / Mitra untuk mengajukan proposal dan berdiskusi langsung dengan pemerintah desa."}
            </p>
            <Button className="w-full" size="lg" onClick={() => { loginAs("usr-mitra"); toast.success("Masuk sebagai Andini Prameswari (akun demo mitra)"); }}>
              Lanjutkan dengan akun demo Mitra
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <Button asChild variant="outline"><Link to="/masuk">Masuk</Link></Button>
              <Button asChild variant="outline"><Link to="/daftar">Daftar akun mitra</Link></Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
