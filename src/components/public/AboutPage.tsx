import { useRef, useState, type CSSProperties } from "react";
import {
  Compass,
  Database,
  Eye,
  ShieldCheck,
  Store,
  UsersRound,
  Volume2,
  VolumeX,
} from "lucide-react";
import { toast } from "sonner";
import { Photo } from "@/components/common/Photo";
import { MainLayout } from "@/layouts/MainLayout";
import { imgUrl } from "@/data/mock/images";
import videoUrl from "@/assets/DESANUSA_v2.mp4";

const pillars = [
  {
    id: "discover",
    letter: "A",
    label: "DISCOVER",
    title: "Mengenali Potensi",
    description:
      "Membantu masyarakat dan pihak luar mengenali identitas serta potensi setiap desa.",
    icon: Compass,
    topics: [
      "Informasi dan profil desa",
      "Potensi alam dan sumber daya",
      "Pariwisata dan budaya",
      "UMKM dan produk lokal",
      "Fasilitas dan informasi wilayah",
    ],
    point: { x: 205, y: 178, labelX: 136, labelY: 196 },
  },
  {
    id: "connect",
    letter: "B",
    label: "CONNECT",
    title: "Menghubungkan Peluang",
    description: "Menghubungkan desa dengan pihak yang dapat mendukung pengembangannya.",
    icon: UsersRound,
    topics: [
      "Masyarakat dan pemerintah desa",
      "Wisatawan dan pengelola wisata",
      "Konsumen dan pelaku UMKM",
      "Calon investor dan pemerintah desa",
      "Organisasi dan mitra pengembangan",
    ],
    point: { x: 492, y: 218, labelX: 440, labelY: 236 },
  },
  {
    id: "develop",
    letter: "C",
    label: "DEVELOP",
    title: "Mendorong Pengembangan",
    description:
      "Membantu mengelola proses pengembangan desa melalui informasi, pelayanan, kemitraan, dan monitoring.",
    icon: ShieldCheck,
    topics: [
      "Pengembangan ekonomi lokal",
      "Pengembangan pariwisata",
      "Pelayanan masyarakat",
      "Pengelolaan kemitraan",
      "Monitoring perkembangan desa",
    ],
    point: { x: 365, y: 438, labelX: 382, labelY: 426 },
  },
] as const;

const fallingLeaves = [
  {
    position: "right-[8%]",
    size: "size-28 sm:size-40",
    color: "text-primary",
    animation: "about-hero-leaf-fall",
    duration: "13s",
    delay: "-2s",
    opacity: 0.13,
  },
  {
    position: "right-[32%]",
    size: "size-20 sm:size-28",
    color: "text-gold",
    animation: "about-hero-leaf-fall-alt",
    duration: "11s",
    delay: "-5s",
    opacity: 0.2,
  },
  {
    position: "left-[7%]",
    size: "size-24 sm:size-36",
    color: "text-primary",
    animation: "about-hero-leaf-fall-alt",
    duration: "16s",
    delay: "-4s",
    opacity: 0.1,
  },
  {
    position: "left-[38%]",
    size: "size-16 sm:size-20",
    color: "text-gold",
    animation: "about-hero-leaf-fall",
    duration: "12s",
    delay: "-7s",
    opacity: 0.18,
  },
] as const;

type FallingLeafStyle = CSSProperties & {
  "--about-leaf-duration": string;
  "--about-leaf-delay": string;
  "--about-leaf-opacity": number;
};

function FallingLeaves() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
      {fallingLeaves.map((leaf) => (
        <svg
          key={leaf.position}
          viewBox="0 0 200 200"
          fill="currentColor"
          className={`about-hero-leaf absolute top-0 ${leaf.position} ${leaf.size} ${leaf.color} ${leaf.animation}`}
          style={
            {
              "--about-leaf-duration": leaf.duration,
              "--about-leaf-delay": leaf.delay,
              "--about-leaf-opacity": leaf.opacity,
            } satisfies FallingLeafStyle
          }
        >
          <path d="M168 22C110 24 58 64 40 132c-3 11 7 21 18 18 68-18 108-70 110-128Z" />
          <path
            d="M46 144 148 42M84 106 78 72M112 78 108 50M98 92l30 4M72 118l28 4"
            fill="none"
            stroke="var(--background)"
            strokeLinecap="round"
            strokeWidth="3"
            opacity=".7"
          />
        </svg>
      ))}
    </div>
  );
}

function FilmReel({ side }: { side: "left" | "right" }) {
  return (
    <div
      aria-hidden="true"
      className={`relative z-10 flex w-4 shrink-0 select-none flex-col items-center sm:w-6 md:w-7 ${side === "left" ? "-mr-1.5 md:-mr-2" : "-ml-1.5 md:-ml-2"}`}
    >
      <div className="h-2.5 w-5 rounded-t-md border border-gold/70 bg-primary md:h-3 md:w-8" />
      <div className="h-1.5 w-4 bg-gold md:w-6" />
      <div className="relative w-3 flex-1 overflow-hidden border-x border-black/20 bg-gradient-to-r from-[#143d29] via-primary to-[#123624] shadow-md md:w-5">
        <div className="absolute inset-y-0 left-1 w-px bg-white/15" />
        <div className="absolute inset-y-0 right-1 w-px bg-black/20" />
      </div>
      <div className="h-1.5 w-4 bg-gold md:w-6" />
      <div className="h-2.5 w-5 rounded-b-sm border border-gold/60 bg-primary md:h-3.5 md:w-9" />
    </div>
  );
}

function ProfileFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);

  const togglePlayback = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      try {
        await video.play();
      } catch (error) {
        console.error("Gagal memutar video profil DESANUSA.", error);
        toast.error("Video profil belum dapat diputar. Coba lagi sebentar.");
      }
    } else {
      video.pause();
    }
  };

  const toggleMuted = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  return (
    <div className="relative mx-auto flex w-full max-w-6xl items-stretch px-2 pt-2 sm:px-5">
      <FilmReel side="left" />
      <div className="relative min-w-0 flex-1 overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-elevated sm:p-5 md:rounded-3xl md:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            background:
              "linear-gradient(125deg, rgb(230 223 211 / 0.38) 0%, transparent 32%, rgb(230 223 211 / 0.28) 65%, transparent 100%)",
          }}
        />
        {["left-2 top-2", "right-2 top-2", "bottom-2 left-2", "bottom-2 right-2"].map(
          (position) => (
            <span
              key={position}
              aria-hidden="true"
              className={`absolute ${position} z-10 size-2.5 rounded-full border-2 border-primary/40 bg-background md:size-3`}
            />
          ),
        )}
        <div className="relative z-10 aspect-video overflow-hidden rounded-xl border border-border bg-[#141e18]">
          <video
            ref={videoRef}
            src={videoUrl}
            poster={imgUrl("hero-jateng")}
            muted={muted}
            controls
            playsInline
            preload="metadata"
            aria-label="Video profil ekosistem DESANUSA"
            className="absolute inset-0 size-full object-cover"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20"
          />
          <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md sm:left-4 sm:top-4 sm:text-xs">
            <span className="size-2 rounded-full bg-gold" />
            Film profil DESANUSA
          </span>
          <button
            type="button"
            onClick={() => void toggleMuted()}
            aria-label={muted ? "Aktifkan suara video" : "Bisukan video"}
            aria-pressed={!muted}
            className="absolute right-3 top-3 z-10 inline-flex min-h-9 items-center gap-2 rounded-full border border-white/20 bg-black/65 px-3 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:right-4 sm:top-4"
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            <span className="hidden sm:inline">{muted ? "Suara mati" : "Suara aktif"}</span>
          </button>
          {!playing && (
            <button
              type="button"
              onClick={() => void togglePlayback()}
              aria-label="Putar video profil DESANUSA"
              className="absolute left-1/2 top-1/2 z-10 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gold bg-primary/95 text-primary-foreground shadow-xl transition hover:scale-105 hover:bg-primary sm:size-16"
            >
              <span className="ml-1 block size-0 border-y-[9px] border-l-[13px] border-y-transparent border-l-current sm:border-y-[12px] sm:border-l-[18px]" />
            </button>
          )}
        </div>
        <p className="relative z-10 mt-3 text-center text-xs text-muted-foreground sm:mt-4 sm:text-sm">
          Mengenal lebih dekat desa, masyarakat, dan potensi Nusantara.
        </p>
      </div>
      <FilmReel side="right" />
    </div>
  );
}

function VisionMissionSection() {
  return (
    <section className="border-t border-border bg-card py-10 sm:py-14 md:py-16">
      <div className="container-page space-y-7 sm:space-y-9 md:space-y-10">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-6">
          <div className="max-w-2xl space-y-2 sm:space-y-3">
            <p className="eyebrow inline-flex items-center gap-2 text-primary">
              <span className="size-2 rounded-full bg-gold" />
              Visi & Misi DESANUSA
            </p>
            <h2 className="display text-3xl leading-tight text-foreground sm:text-4xl">
              Arah Pengembangan Desa Nusantara
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Landasan strategis untuk mendorong kemajuan ekonomi, transparansi pelayanan, dan
            kemitraan desa.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-12 md:gap-5">
          <article className="relative col-span-2 flex min-h-[245px] flex-col justify-end overflow-hidden rounded-2xl border border-border p-4 text-white shadow-soft sm:min-h-[270px] sm:p-6 md:col-span-7 md:min-h-[290px] md:rounded-3xl md:p-7">
            <Photo src="hero-jateng" alt="" eager className="absolute inset-0" />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0f2e1f]/95 via-primary/70 to-primary/20"
            />
            <div className="relative z-10 max-w-2xl space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-gold text-gold-foreground sm:size-10">
                  <Eye className="size-5" />
                </span>
                <span className="rounded-full border border-gold/40 bg-black/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold sm:text-xs">
                  Visi
                </span>
              </div>
              <h3 className="display text-2xl text-white sm:text-3xl">
                Platform Digital Pengembangan Desa
              </h3>
              <p className="text-xs leading-relaxed text-white/90 sm:text-sm">
                Menjadi platform digital yang mendorong kemajuan ekonomi, meningkatkan kesejahteraan
                masyarakat, dan memperkenalkan potensi desa ke tingkat regional maupun nasional.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {["Kemajuan Ekonomi", "Kesejahteraan Warga", "Regional & Nasional"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/20 bg-white/15 px-2.5 py-1 text-[10px] text-white sm:px-3 sm:text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </article>

          <article className="col-span-1 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-3.5 shadow-sm sm:p-5 md:col-span-5 md:gap-5 md:rounded-3xl md:p-7">
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground sm:size-10">
                  <Database className="size-4 sm:size-5" />
                </span>
                <span className="rounded-full bg-secondary px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-primary sm:px-2.5 sm:text-[11px]">
                  Misi
                </span>
              </div>
              <h3 className="display text-base leading-snug text-foreground sm:text-xl md:text-2xl">
                Digitalisasi & Data Terstruktur
              </h3>
              <p className="text-[11px] leading-relaxed text-muted-foreground sm:text-sm">
                Mendigitalisasi informasi dan potensi desa dengan data terstruktur untuk mendukung
                monitoring perkembangan wilayah.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 border-t border-border pt-3 sm:gap-2">
              {["Informasi Desa", "Monitoring Wilayah"].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-secondary px-2 py-1 text-[9px] text-muted-foreground sm:px-2.5 sm:text-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          </article>

          <article className="col-span-1 flex flex-col justify-between gap-4 rounded-2xl bg-primary p-3.5 text-primary-foreground shadow-sm sm:p-5 md:col-span-5 md:gap-6 md:rounded-3xl md:p-7">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[9px] font-semibold uppercase tracking-wider text-gold sm:text-[11px]">
                Misi · Tata Kelola
              </span>
              <ShieldCheck className="size-5 text-gold sm:size-6" />
            </div>
            <div className="space-y-2">
              <h3 className="display text-lg leading-snug text-primary-foreground sm:text-2xl">
                Transparansi & Pelayanan
              </h3>
              <p className="text-[11px] leading-relaxed text-primary-foreground/85 sm:text-sm">
                Meningkatkan transparansi informasi dan kualitas pelayanan masyarakat secara terbuka
                dan terintegrasi.
              </p>
            </div>
          </article>

          <article className="col-span-2 grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-3 rounded-2xl border border-border bg-background p-3.5 shadow-sm sm:grid-cols-[minmax(0,1fr)_8rem] sm:gap-5 sm:p-5 md:col-span-7 md:grid-cols-[minmax(0,1fr)_12rem] md:rounded-3xl md:gap-6 md:p-7">
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground sm:size-10">
                  <Store className="size-4 sm:size-5" />
                </span>
                <span className="rounded-full bg-secondary px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-primary sm:px-2.5 sm:text-[11px]">
                  Misi
                </span>
              </div>
              <h3 className="display text-lg leading-snug text-foreground sm:text-xl md:text-2xl">
                Pasar UMKM, Wisata & Kemitraan
              </h3>
              <p className="text-[11px] leading-relaxed text-muted-foreground sm:text-sm">
                Memperluas jangkauan pasar UMKM lokal, mempromosikan pariwisata dan budaya, serta
                menjembatani desa dengan calon investor dan mitra strategis.
              </p>
            </div>
            <Photo
              src="anyaman"
              alt="Kerajinan anyaman warga desa"
              className="h-28 w-20 rounded-xl sm:h-36 sm:w-32 md:h-48 md:w-48"
            />
          </article>
        </div>
      </div>
    </section>
  );
}

function PillarDiagram({
  activePillar,
  onSelect,
}: {
  activePillar: (typeof pillars)[number]["id"];
  onSelect: (id: (typeof pillars)[number]["id"]) => void;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-2 shadow-sm sm:p-4 md:rounded-3xl md:p-5">
      <svg
        viewBox="0 0 680 580"
        className="block h-auto w-full select-none"
        role="group"
        aria-label="Pilih salah satu pilar DESANUSA"
      >
        <defs>
          <pattern id="about-grid" width="55" height="55" patternUnits="userSpaceOnUse">
            <path d="M 55 0 L 0 0 0 55" fill="none" stroke="#164a32" strokeOpacity=".12" />
          </pattern>
        </defs>
        <rect width="680" height="580" rx="20" fill="url(#about-grid)" />
        <g fill="none" stroke="#164a32">
          {[46, 96, 168, 248].map((radius) => (
            <circle
              key={radius}
              cx="340"
              cy="285"
              r={radius}
              strokeOpacity={radius < 100 ? 0.28 : 0.17}
              strokeWidth="1.2"
            />
          ))}
        </g>
        {pillars.map((pillar, index) => {
          const active = activePillar === pillar.id;
          const { x, y, labelX, labelY } = pillar.point;
          return (
            <g
              key={pillar.id}
              role="button"
              tabIndex={0}
              aria-label={`Pilih pilar ${pillar.label}`}
              aria-pressed={active}
              className="cursor-pointer outline-none"
              opacity={active ? 1 : 0.42}
              onClick={() => onSelect(pillar.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(pillar.id);
                }
              }}
            >
              <line x1="340" y1="285" x2={x} y2={y} stroke="#164a32" strokeWidth="2" />
              <circle
                cx={x}
                cy={y}
                r="11"
                fill="#fef8f3"
                stroke={index === 1 ? "#d1b46a" : "#164a32"}
                strokeWidth="5"
              />
              <rect x={labelX} y={labelY} width="116" height="25" rx="12.5" fill="#164a32" />
              <text
                x={labelX + 58}
                y={labelY + 17}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#fff"
                letterSpacing="0.05em"
              >
                {pillar.letter}. {pillar.label}
              </text>
            </g>
          );
        })}
        <circle cx="340" cy="285" r="16" fill="#164a32" stroke="#d1b46a" strokeWidth="4" />
        <circle cx="340" cy="285" r="5" fill="#fef8f3" />
        <rect x="293" y="308" width="94" height="22" rx="11" fill="#fef8f3" stroke="#164a32" />
        <text
          x="340"
          y="323"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#164a32"
          letterSpacing="0.08em"
        >
          DESANUSA
        </text>
      </svg>
    </div>
  );
}

function PillarCards({
  activePillar,
  onSelect,
}: {
  activePillar: (typeof pillars)[number]["id"];
  onSelect: (id: (typeof pillars)[number]["id"]) => void;
}) {
  return (
    <div className="space-y-3 sm:space-y-4">
      {pillars.map((pillar, index) => {
        const active = activePillar === pillar.id;
        const Icon = pillar.icon;
        return (
          <button
            key={pillar.id}
            type="button"
            onClick={() => onSelect(pillar.id)}
            aria-pressed={active}
            className={`w-full rounded-2xl bg-card p-4 text-left shadow-sm transition sm:p-5 ${active ? "border-2 border-primary" : "border border-border hover:border-primary/40"} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
          >
            <span className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl ${index === 1 ? "bg-gold/20 text-gold-foreground" : "bg-secondary text-primary"}`}
              >
                <Icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg leading-snug text-foreground sm:text-xl">
                  {pillar.letter}. {pillar.label} — {pillar.title}
                </span>
                <span className="mt-1.5 block text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {pillar.description}
                </span>
              </span>
            </span>
            <span className="mt-4 grid grid-cols-1 gap-x-4 gap-y-2 border-t border-border pt-3 text-xs text-foreground sm:grid-cols-2">
              {pillar.topics.map((topic) => (
                <span key={topic} className="flex items-start gap-2">
                  <span
                    className={`mt-1.5 size-1.5 shrink-0 rounded-full ${index === 1 ? "bg-gold" : "bg-primary"}`}
                  />
                  {topic}
                </span>
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ConceptsSection() {
  const [activePillar, setActivePillar] = useState<(typeof pillars)[number]["id"]>("discover");

  return (
    <section className="overflow-hidden border-t border-border bg-background py-10 sm:py-14 md:py-16">
      <div className="container-page space-y-7 sm:space-y-9 md:space-y-10">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-6">
          <div className="max-w-2xl space-y-2 sm:space-y-3">
            <p className="eyebrow inline-flex items-center gap-2 text-primary">
              <span className="size-2 rounded-full bg-gold" />
              Konsep utama
            </p>
            <h2 className="display text-3xl leading-tight text-foreground sm:text-4xl">
              Discover, Connect, Develop
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Tiga pilar yang memetakan potensi desa, mempertemukan para penggerak, dan mendukung
            pengembangan yang berkelanjutan.
          </p>
        </div>

        <div className="grid items-center gap-5 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <PillarDiagram activePillar={activePillar} onSelect={setActivePillar} />
          </div>
          <div className="lg:col-span-5">
            <PillarCards activePillar={activePillar} onSelect={setActivePillar} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutPage() {
  return (
    <MainLayout>
      <section className="relative isolate overflow-hidden border-b border-border bg-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgb(22 74 50 / 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgb(22 74 50 / 0.06) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 360"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full text-primary/10 sm:h-56 md:h-72"
        >
          <path
            d="M0 245 180 185 340 225 560 135 760 205 980 95 1190 175 1340 120 1440 160v200H0Z"
            fill="currentColor"
          />
          <g className="about-fog-drift" fill="var(--background)" opacity=".66">
            <ellipse cx="320" cy="245" rx="340" ry="34" />
            <ellipse cx="960" cy="210" rx="380" ry="42" />
          </g>
          <path
            d="M0 300 210 240 410 280 650 190 860 250 1090 140 1290 215 1440 185v175H0Z"
            fill="currentColor"
            opacity=".65"
          />
          <g className="about-fog-drift-slow" fill="var(--background)" opacity=".7">
            <ellipse cx="540" cy="292" rx="360" ry="30" />
            <ellipse cx="1180" cy="268" rx="340" ry="32" />
          </g>
          <path
            d="M0 330 260 285 520 315 780 255 1030 295 1260 220 1440 265v95H0Z"
            fill="currentColor"
            opacity=".55"
          />
        </svg>
        <FallingLeaves />

        <div className="container-page relative z-10 space-y-7 py-9 sm:space-y-9 sm:py-12 md:space-y-10 md:py-14">
          <div className="max-w-3xl space-y-3 sm:space-y-5">
            <p className="eyebrow inline-flex items-center gap-2 text-primary">
              <span className="size-2 rounded-full bg-gold" />
              Tentang DESANUSA
            </p>
            <h1 className="display text-4xl leading-[1.08] text-primary sm:text-5xl">
              Tentang Desanusa
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base md:text-lg">
              DESANUSA hadir sebagai ekosistem digital yang menghubungkan desa dengan masyarakat,
              wisatawan, pelaku UMKM, calon investor, mitra pengembangan, dan pemerintah daerah.
              Bukan sekadar website profil desa, DESANUSA membantu desa memperkenalkan potensi,
              membangun koneksi, dan mengelola proses pengembangannya.
            </p>
          </div>
          <ProfileFilm />
        </div>
      </section>
      <div id="visi-misi">
        <VisionMissionSection />
      </div>
      <ConceptsSection />
    </MainLayout>
  );
}
