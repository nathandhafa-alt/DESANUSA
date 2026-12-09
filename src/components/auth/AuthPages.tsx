import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, KeyRound, LockKeyhole, Mail, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { FormInput, FormSelect } from "@/components/forms/Fields";
import { Logo } from "@/components/navigation/Logo";
import { Button } from "@/components/ui/button";
import { auth } from "@/hooks/use-auth";
import {
  authService,
  desanusaService,
  mapAuthUser,
  type ApiVillage,
} from "@/services/desanusaService";
import { ApiException } from "@/lib/api";
import { PUBLIC_ROLES } from "@/utils/roles";

type PublicRole = "umkm" | "mitra";

type PublicRoleOption = {
  role: PublicRole;
  label: string;
  description?: string;
};

function toPublicRole(value: string): PublicRole {
  return value === "mitra" ? "mitra" : "umkm";
}

function AuthShell({
  children,
  title,
  subtitle,
  mode = "utility",
}: {
  children: ReactNode;
  title: string;
  subtitle: string;
  mode?: "login" | "register" | "utility";
}) {
  const isRegister = mode === "register";
  const isUtility = mode === "utility";
  const isLogin = mode === "login";
  const panelTitle = isUtility
    ? "Potensi desa, lebih dekat."
    : isRegister
      ? "Sudah punya akun?"
      : "Belum punya akun?";
  const panelSubtitle = isUtility
    ? "Satu platform untuk menjelajah, berkolaborasi, dan mengembangkan desa Jawa Tengah."
    : isRegister
      ? "Masuk kembali untuk melanjutkan perjalanan dan mengelola aktivitas Anda di DESANUSA."
      : "Bergabung sebagai pelaku UMKM atau mitra dan temukan peluang di seluruh Jawa Tengah.";

  return (
    <main className="relative min-h-[100svh] overflow-x-hidden bg-slate-950">
      <img
        src="/logo.png"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover object-center"
      />
      {!isLogin && (
        <>
          <div className="absolute inset-0 bg-slate-950/60" aria-hidden="true" />
          <div
            className="absolute inset-0 bg-gradient-to-br from-emerald-950/35 via-slate-950/30 to-slate-950/80"
            aria-hidden="true"
          />
        </>
      )}
      <div
        className={`relative mx-auto flex min-h-[100svh] items-center justify-center ${
          isLogin
            ? "w-full max-w-none p-0"
            : isRegister
              ? "w-full max-w-7xl flex-col gap-3 p-4 sm:p-6"
              : "max-w-7xl p-3 sm:p-6"
        }`}
      >
        {isLogin && (
          <Link
            to="/"
            className="absolute left-[18%] right-4 top-[calc(34svh-3.25rem)] z-40 inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/70 bg-slate-950/85 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-black/40 backdrop-blur-md transition hover:bg-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:hidden"
          >
            <ArrowLeft className="size-4" />
            Kembali ke beranda
          </Link>
        )}
        {isRegister && (
          <Link
            to="/"
            className="inline-flex min-h-10 w-full max-w-6xl items-center gap-2 rounded-xl border border-white/70 bg-slate-950/85 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-black/40 backdrop-blur-md transition hover:bg-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:hidden"
          >
            <ArrowLeft className="size-4" />
            Kembali ke beranda
          </Link>
        )}
        <div
          className={`grid w-full max-w-6xl overflow-hidden rounded-[1.75rem] border border-white/15 bg-slate-950/25 shadow-2xl shadow-black/30 md:min-h-[640px] md:grid-cols-2 md:rounded-[2rem] ${
            isLogin
              ? "relative min-h-[100svh] max-w-none grid-cols-1 rounded-none border-0 bg-transparent shadow-none backdrop-blur-none sm:grid-cols-2"
              : "backdrop-blur-sm"
          }`}
        >
          <aside
            className={
              isLogin
                ? "absolute inset-0 z-30 flex min-h-[100svh] flex-col justify-between px-6 py-7 text-white sm:relative sm:inset-auto sm:z-auto sm:min-h-0 sm:justify-end sm:p-10 sm:pb-8 lg:p-14 lg:pb-10"
                : "relative hidden flex-col justify-between p-10 text-white md:flex lg:p-14"
            }
          >
            {!isLogin && (
              <Link to="/" className="relative z-10 inline-flex w-fit rounded-xl">
                <Logo />
              </Link>
            )}
            <div className={`relative z-10 ${isLogin ? "max-w-[18rem] sm:max-w-md" : "max-w-md"}`}>
              {!isLogin && (
                <p className="mb-5 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white/85">
                  Smart Village · Jawa Tengah
                </p>
              )}
              <h2
                className={
                  isLogin
                    ? "max-w-sm text-2xl font-extrabold leading-tight text-white [-webkit-text-stroke:0.6px_rgba(0,0,0,0.75)] [text-shadow:0_2px_5px_rgba(0,0,0,1),0_0_12px_rgba(0,0,0,0.9)] sm:text-3xl lg:text-4xl"
                    : "display text-5xl leading-[1.05] lg:text-6xl"
                }
              >
                {panelTitle}
              </h2>
              <p
                className={`max-w-sm ${isLogin ? "text-white" : "text-white/80"} ${
                  isLogin
                    ? "mt-2 text-xs font-semibold leading-5 [text-shadow:0_1px_3px_rgba(0,0,0,1),0_0_10px_rgba(0,0,0,0.95)] sm:mt-5 sm:text-sm sm:leading-6 lg:text-base"
                    : "mt-5 text-sm leading-6 lg:text-base"
                }`}
              >
                {panelSubtitle}
              </p>
              {isUtility ? (
                <Link
                  to="/"
                  className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:border-white/60 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Kembali ke beranda <ArrowRight className="size-4" />
                </Link>
              ) : isRegister ? (
                <Link
                  to="/masuk"
                  className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:border-white/60 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Masuk ke akun <ArrowRight className="size-4" />
                </Link>
              ) : (
                <Link
                  to="/daftar"
                  search={{ role: "umkm" }}
                  className={`inline-flex items-center gap-2 rounded-full border font-semibold text-white backdrop-blur-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    isLogin
                      ? "border-white/85 bg-slate-950/75 shadow-lg shadow-black/40 [text-shadow:0_1px_2px_rgba(0,0,0,0.9)] hover:bg-slate-950/90"
                      : "border-white/35 bg-white/10 hover:border-white/60 hover:bg-white/20"
                  } ${
                    isLogin
                      ? "mt-8 !hidden min-h-11 px-5 py-2.5 text-sm sm:!inline-flex"
                      : "mt-8 min-h-11 px-5 py-2.5 text-sm"
                  }`}
                >
                  Daftar sekarang <ArrowRight className="size-4" />
                </Link>
              )}
            </div>
            {isLogin && (
              <Link
                to="/daftar"
                search={{ role: "umkm" }}
                className="!inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-white/85 bg-slate-950/75 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-black/40 backdrop-blur-md transition [text-shadow:0_1px_2px_rgba(0,0,0,0.9)] hover:bg-slate-950/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:!hidden"
              >
                Daftar sekarang <ArrowRight className="size-4" />
              </Link>
            )}
            {!isLogin && (
              <p className="relative z-10 text-xs text-white/65">
                DESANUSA · Menghubungkan potensi desa
              </p>
            )}
          </aside>
          <section
            className={`flex items-center px-5 py-7 shadow-xl sm:px-9 sm:py-10 md:px-10 lg:px-14 ${
              isLogin
                ? "absolute left-[18%] right-4 top-[34svh] bottom-4 z-20 min-h-0 rounded-2xl border border-white/20 bg-slate-950/15 px-5 py-5 text-white shadow-2xl backdrop-blur-sm sm:static sm:inset-auto sm:z-auto sm:min-h-[100svh] sm:rounded-none sm:border-0 sm:bg-slate-950/10 sm:px-9 sm:py-10 sm:shadow-xl"
                : "bg-background"
            }`}
          >
            <div className="mx-auto w-full max-w-md">
              <div
                className={`mb-5 flex items-center justify-between gap-3 sm:mb-8 md:mb-10 ${
                  isLogin ? "hidden" : isRegister ? "hidden sm:flex" : ""
                }`}
              >
                <Link to="/" className="md:hidden">
                  <Logo />
                </Link>
                {!isLogin && (
                  <Link
                    to="/"
                    className="ml-auto inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ArrowLeft className="size-4" />
                    Beranda
                  </Link>
                )}
              </div>
              <h1
                className={
                  isLogin
                    ? "text-4xl font-medium text-white sm:text-3xl lg:text-4xl"
                    : isRegister
                      ? "display text-3xl text-foreground sm:text-5xl"
                      : "display text-4xl text-foreground sm:text-5xl"
                }
              >
                {title}
              </h1>
              {!isLogin && (
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{subtitle}</p>
              )}
              <div className="mt-7 sm:mt-8">{children}</div>
              {!isUtility && !isLogin && (
                <p
                  className={`mt-6 text-center text-sm ${
                    isLogin ? "text-white/65" : "text-muted-foreground"
                  }`}
                >
                  {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
                  {isRegister ? (
                    <Link
                      to="/masuk"
                      className={`font-semibold underline-offset-4 hover:underline ${
                        isLogin ? "text-white" : "text-primary"
                      }`}
                    >
                      Masuk
                    </Link>
                  ) : (
                    <Link
                      to="/daftar"
                      search={{ role: "umkm" }}
                      className={`font-semibold underline-offset-4 hover:underline ${
                        isLogin ? "text-white" : "text-primary"
                      }`}
                    >
                      Daftar sekarang
                    </Link>
                  )}
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const result = await authService.login(email, password);
      auth.loginWithUser(mapAuthUser(result.user));
      toast.success(`Berhasil masuk sebagai ${result.user.name}`);
      await navigate({ to: "/dashboard" });
    } catch (err) {
      if (err instanceof ApiException) {
        toast.error(err.message || "Email atau kata sandi tidak valid.");
      } else {
        toast.error("Tidak dapat terhubung ke server API.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell mode="login" title="Masuk" subtitle="Masuk ke akun DESANUSA Anda.">
      <form className="space-y-6" onSubmit={handleLogin}>
        <label className="block text-sm text-white/70">
          <span>Email</span>
          <span className="relative mt-2 block">
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11 w-full border-0 border-b border-white/45 bg-transparent pr-10 text-white outline-none transition placeholder:text-white/40 focus:border-white focus:ring-0"
              aria-label="Email"
            />
            <Mail className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-white/65" />
          </span>
        </label>
        <label className="block text-sm text-white/70">
          <span>Kata sandi</span>
          <span className="relative mt-2 block">
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="h-11 w-full border-0 border-b border-white/45 bg-transparent pr-10 text-white outline-none transition placeholder:text-white/40 focus:border-white focus:ring-0"
              aria-label="Kata sandi"
            />
            <LockKeyhole className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-white/65" />
          </span>
        </label>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="min-w-32 rounded-full border border-white/40 bg-white/10 px-6 text-white hover:bg-white/20"
          >
            {submitting ? "Memproses..." : "Masuk"} <ArrowRight />
          </Button>
          <Link
            to="/lupa-sandi"
            className="text-sm text-white/70 underline-offset-4 hover:underline"
          >
            Lupa sandi?
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}

export function RegisterPage({ initialRole = "umkm" }: { initialRole?: PublicRole }) {
  const navigate = useNavigate();
  const publicRoles = PUBLIC_ROLES as unknown as PublicRoleOption[];
  const [villages, setVillages] = useState<ApiVillage[]>([]);
  const [loadingVillages, setLoadingVillages] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<PublicRole>(toPublicRole(initialRole));
  const [villageId, setVillageId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    desanusaService
      .getVillages({ per_page: 100 })
      .then((items) => {
        if (active) setVillages(items);
      })
      .catch(() => {
        if (active) toast.error("Daftar desa tidak dapat dimuat dari server.");
      })
      .finally(() => {
        if (active) setLoadingVillages(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <AuthShell
      mode="register"
      title="Buat akun DESANUSA"
      subtitle="Pilih peran yang sesuai untuk Anda."
    >
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault();
          setSubmitting(true);
          try {
            const user = await auth.register({
              name,
              email,
              password,
              phone,
              role,
              villageId: role === "umkm" ? villageId : undefined,
            });
            toast.success(`Akun ${user.name} berhasil terdaftar.`);
            void navigate({ to: "/dashboard" }).catch((error: unknown) => {
              console.error("Pendaftaran berhasil, tetapi dashboard tidak dapat dibuka.", error);
              toast.error("Akun berhasil dibuat. Silakan masuk untuk melanjutkan.");
            });
          } catch (error) {
            console.error("Pendaftaran akun gagal.", error);
            toast.error(
              error instanceof ApiException
                ? error.message
                : error instanceof TypeError
                  ? "API tidak dapat dijangkau dari browser. Periksa alamat API dan CORS."
                  : error instanceof Error
                    ? `Pendaftaran gagal: ${error.message}`
                    : "Pendaftaran gagal karena terjadi kesalahan yang tidak diketahui.",
            );
          } finally {
            setSubmitting(false);
          }
        }}
      >
        <FormInput
          label="Nama lengkap"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <FormInput
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <FormInput
          label="Nomor telepon"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
        <FormInput
          label="Kata sandi"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          help="Minimal 8 karakter."
        />
        <FormSelect
          label="Jenis akun"
          value={role}
          onChange={(e) => setRole(toPublicRole(e.target.value))}
          options={publicRoles.map((item) => ({ value: item.role, label: item.label }))}
        />
        {role === "umkm" && (
          <FormSelect
            label="Desa"
            value={villageId}
            onChange={(e) => setVillageId(e.target.value)}
            options={villages.map((village) => ({
              value: String(village.id),
              label: `${village.name} - ${village.district_name}, ${village.regency_name}`,
            }))}
            placeholder={loadingVillages ? "Memuat desa..." : "Pilih desa"}
            disabled={loadingVillages || villages.length === 0}
            required
            wrapClassName="sm:col-span-2"
          />
        )}
        <Button
          type="submit"
          className="mt-2 w-full sm:col-span-2"
          size="lg"
          disabled={submitting || loadingVillages || (role === "umkm" && villages.length === 0)}
        >
          <UserPlus /> {submitting ? "Mendaftarkan..." : "Daftar"}
        </Button>
      </form>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  return (
    <AuthShell mode="utility" title="Lupa kata sandi" subtitle="Masukkan email akun demo Anda.">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (email.trim()) void navigate({ to: "/reset-sandi", search: { email } });
        }}
      >
        <FormInput
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Button type="submit" className="w-full">
          <KeyRound />
          Lanjutkan reset
        </Button>
      </form>
    </AuthShell>
  );
}

export function ResetPasswordPage({ email = "" }: { email?: string }) {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  return (
    <AuthShell
      mode="utility"
      title="Atur ulang kata sandi"
      subtitle="Simulasi reset untuk akun demo."
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (auth.resetPassword(email, password)) {
            toast.success("Kata sandi diperbarui");
            void navigate({ to: "/masuk" });
          } else toast.error("Email tidak ditemukan.");
        }}
      >
        <FormInput
          label="Kata sandi baru"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />
        <Button type="submit" className="w-full">
          Simpan kata sandi
        </Button>
      </form>
    </AuthShell>
  );
}

export function SelectAccountPage() {
  const publicRoles = PUBLIC_ROLES as unknown as PublicRoleOption[];
  return (
    <AuthShell
      mode="utility"
      title="Pilih jenis akun"
      subtitle="Tentukan peran awal Anda di DESANUSA."
    >
      <div className="grid gap-3">
        {publicRoles.map((item) => (
          <Link
            key={item.role}
            to="/daftar"
            search={{ role: item.role }}
            className="rounded-2xl border border-border p-5 transition hover:border-primary"
          >
            <p className="font-semibold">{item.label}</p>
            {item.description && (
              <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
            )}
          </Link>
        ))}
      </div>
    </AuthShell>
  );
}
