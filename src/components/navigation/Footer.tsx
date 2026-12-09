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
      <div className="container-page grid grid-cols-2 gap-x-4 gap-y-8 py-9 md:grid-cols-12 md:gap-10 md:py-14">
        <div className="col-span-2 md:col-span-5">
          <Logo className="text-primary" />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground md:mt-4">
            {village
              ? `Portal resmi ${village.name}, Kecamatan ${village.district}, ${formatRegencyName(village.regency)} — bagian dari ekosistem DESANUSA.`
              : "Platform desa cerdas dan pembangunan wilayah yang menghubungkan masyarakat desa, wisatawan, UMKM, mitra pembangunan, dan pemerintah daerah di Jawa Tengah."}
          </p>
          <div className="mt-4 flex gap-2 md:mt-5">
            {social.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:border-primary hover:text-primary"
              >
                <s.icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
        <div className="min-w-0 md:col-span-3">
          <p className="eyebrow mb-3 text-muted-foreground md:mb-4">Jelajahi</p>
          <ul className="grid grid-cols-2 gap-x-2 gap-y-1 text-sm md:grid-cols-1 md:gap-y-2.5">
            {village
              ? (
                  [
                    ["Beranda Desa", "/desa/$slug"],
                    ["Profil", "/desa/$slug/profil"],
                    ["Wisata", "/desa/$slug/wisata"],
                    ["UMKM", "/desa/$slug/umkm"],
                    ["Investasi", "/desa/$slug/investasi"],
                    ["Kontak", "/desa/$slug/kontak"],
                  ] as const
                ).map(([label, to]) => (
                  <li key={to}>
                    <Link
                      to={to}
                      params={{ slug: village.slug }}
                      className="flex min-h-11 items-center text-muted-foreground transition hover:text-foreground md:inline md:min-h-0"
                    >
                      {label}
                    </Link>
                  </li>
                ))
              : MAIN_LINKS.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      className="flex min-h-11 items-center text-muted-foreground transition hover:text-foreground md:inline md:min-h-0"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
            {!village && (
              <li>
                <Link
                  to="/wilayah"
                  className="flex min-h-11 items-center text-muted-foreground transition hover:text-foreground md:inline md:min-h-0"
                >
                  Jelajah Wilayah
                </Link>
              </li>
            )}
          </ul>
        </div>
        <div className="min-w-0 md:col-span-4">
          <p className="eyebrow mb-3 text-muted-foreground md:mb-4">Kontak</p>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex min-w-0 items-start gap-2.5 md:gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
              <span className="min-w-0 break-words">
                {village ? village.address || "Alamat desa belum diatur" : "Jawa Tengah"}
              </span>
            </li>
            <li className="flex min-w-0 items-start gap-2.5 md:gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-gold" />
              <span className="min-w-0 break-words">
                {village
                  ? village.phone || "Nomor telepon belum diatur"
                  : settings.supportPhone || "Nomor dukungan belum diatur"}
              </span>
            </li>
            <li className="flex min-w-0 items-start gap-2.5 md:gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-gold" />
              <span className="min-w-0 break-words">
                {village
                  ? village.email || "Email belum diatur"
                  : settings.supportEmail || "Email dukungan belum diatur"}
              </span>
            </li>
          </ul>
          {village && (
            <Link
              to="/"
              className="mt-5 inline-block text-sm font-semibold text-gold hover:underline"
            >
              ← Kembali ke DESANUSA
            </Link>
          )}
        </div>
      </div>
      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-2 pt-5 pb-[calc(6rem_+_env(safe-area-inset-bottom))] text-xs text-muted-foreground md:flex-row md:justify-between md:pb-5">
          <p>
            © 2026 {settings.platformName}. {settings.tagline}.
          </p>
          <p>
            DESANUSA memfasilitasi penemuan dan alur kemitraan, bukan otorisasi investasi secara
            hukum.
          </p>
        </div>
      </div>
    </footer>
  );
}
