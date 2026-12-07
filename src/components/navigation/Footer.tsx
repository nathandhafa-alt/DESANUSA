import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { Logo } from "./Logo";
import { MAIN_LINKS } from "./MainNavbar";
import { useDb } from "@/services/store";
import type { Village } from "@/types";
import { formatRegencyName } from "@/utils/format";

/** Shared footer. Inside a village portal it shows the village's own contact details. */
export function Footer({ village }: { village?: Village }) {
  const settings = useDb().settings;
  const social = [
    { icon: Instagram, label: "Instagram", href: "https://www.instagram.com/" },
    { icon: Facebook, label: "Facebook", href: "https://www.facebook.com/" },
    { icon: Youtube, label: "YouTube", href: "https://www.youtube.com/" },
  ];
  return (
    <footer className="border-t border-border bg-card text-card-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo className="text-primary" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {village
              ? `Portal resmi ${village.name}, Kecamatan ${village.district}, ${formatRegencyName(village.regency)} — bagian dari ekosistem DESANUSA.`
              : "Platform desa cerdas dan pembangunan wilayah yang menghubungkan masyarakat desa, wisatawan, UMKM, mitra pembangunan, dan pemerintah daerah di Jawa Tengah."}
          </p>
          <div className="mt-5 flex gap-2">
            {social.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} className="flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:border-primary hover:text-primary">
                <s.icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
        <div className="md:col-span-3">
          <p className="eyebrow mb-4 text-muted-foreground">Jelajahi</p>
          <ul className="space-y-2.5 text-sm">
            {village
              ? (
                  [
                    ["Beranda Desa", "/desa/$slug"], ["Profil", "/desa/$slug/profil"], ["Wisata", "/desa/$slug/wisata"],
                    ["UMKM", "/desa/$slug/umkm"], ["Investasi", "/desa/$slug/investasi"], ["Kontak", "/desa/$slug/kontak"],
                  ] as const
                ).map(([label, to]) => (
                  <li key={to}><Link to={to} params={{ slug: village.slug }} className="text-muted-foreground transition hover:text-foreground">{label}</Link></li>
                ))
              : MAIN_LINKS.map((l) => (
                  <li key={l.to}><Link to={l.to} className="text-muted-foreground transition hover:text-foreground">{l.label}</Link></li>
                ))}
            {!village && <li><Link to="/wilayah" className="text-muted-foreground transition hover:text-foreground">Jelajah Wilayah</Link></li>}
          </ul>
        </div>
        <div className="md:col-span-4">
          <p className="eyebrow mb-4 text-muted-foreground">Kontak</p>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-gold" />{village ? village.address || "Alamat desa belum diatur" : "Jawa Tengah"}</li>
            <li className="flex gap-3"><Phone className="mt-0.5 size-4 shrink-0 text-gold" />{village ? village.phone || "Nomor telepon belum diatur" : settings.supportPhone || "Nomor dukungan belum diatur"}</li>
            <li className="flex gap-3"><Mail className="mt-0.5 size-4 shrink-0 text-gold" />{village ? village.email || "Email belum diatur" : settings.supportEmail || "Email dukungan belum diatur"}</li>
          </ul>
          {village && (
            <Link to="/" className="mt-5 inline-block text-sm font-semibold text-gold hover:underline">← Kembali ke DESANUSA</Link>
          )}
        </div>
      </div>
      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-muted-foreground md:flex-row md:justify-between">
          <p>© 2026 {settings.platformName}. {settings.tagline}.</p>
          <p>DESANUSA memfasilitasi penemuan dan alur kemitraan, bukan otorisasi investasi secara hukum.</p>
        </div>
      </div>
    </footer>
  );
}
