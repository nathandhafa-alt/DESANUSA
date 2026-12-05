import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, KeyRound, UserPlus } from "lucide-react";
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
}: {
  children: ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1fr_1.15fr]">
      <section className="hidden bg-primary p-10 text-primary-foreground lg:flex lg:flex-col">
        <Link to="/" className="text-on-image">
          <Logo />
        </Link>
        <div className="my-auto max-w-md">
          <p className="display text-6xl">Bangkitkan potensi dari desa.</p>
          <p className="mt-5 text-primary-foreground/75">
            Satu akun untuk menjelajah, berkolaborasi, dan mengembangkan desa Jawa Tengah.
          </p>
        </div>
      </section>
      <section className="flex items-center justify-center bg-background px-5 py-10">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground"
          >
            <ArrowLeft className="size-4" />
            Kembali ke beranda
          </Link>
          <h1 className="display text-4xl text-foreground">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </section>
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
    <AuthShell
      title="Masuk ke DESANUSA"
      subtitle="Masuk menggunakan akun yang terdaftar di sistem."
    >
      <form className="space-y-4" onSubmit={handleLogin}>
        <FormInput
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <FormInput
          label="Kata sandi"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button type="submit" className="w-full" size="lg" disabled={submitting}>
          {submitting ? "Memproses..." : "Masuk"}
        </Button>
      </form>
      <div className="mt-5 flex justify-between text-sm">
        <Link to="/lupa-sandi" className="text-primary">
          Lupa sandi?
        </Link>
        <Link to="/daftar" search={{ role: "umkm" }} className="text-primary">
          Daftar akun
        </Link>
      </div>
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
    <AuthShell title="Buat akun DESANUSA" subtitle="Pilih peran yang sesuai untuk Anda.">
      <form
        className="grid gap-4"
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
          />
        )}
        <Button
          type="submit"
          className="mt-2 w-full"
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
    <AuthShell title="Lupa kata sandi" subtitle="Masukkan email akun demo Anda.">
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
    <AuthShell title="Atur ulang kata sandi" subtitle="Simulasi reset untuk akun demo.">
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
    <AuthShell title="Pilih jenis akun" subtitle="Tentukan peran awal Anda di DESANUSA.">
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
