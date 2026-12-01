import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Eye, EyeOff, KeyRound, Mail, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { FormInput, FormSelect } from "@/components/forms/Fields";
import { Logo } from "@/components/navigation/Logo";
import { Button } from "@/components/ui/button";
import { useDb } from "@/services/store";
import { auth } from "@/hooks/use-auth";
import { PUBLIC_ROLES } from "@/utils/roles";
import type { Role } from "@/types";

function AuthShell({ children, title, subtitle }: { children: ReactNode; title: string; subtitle: string }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1fr_1.15fr]">
      <section className="hidden bg-primary p-10 text-primary-foreground lg:flex lg:flex-col"><Link to="/" className="text-on-image"><Logo /></Link><div className="my-auto max-w-md"><p className="display text-6xl">Bangkitkan potensi dari desa.</p><p className="mt-5 text-primary-foreground/75">Satu akun untuk menjelajah, berkolaborasi, dan mengembangkan desa Jawa Tengah.</p></div></section>
      <section className="flex items-center justify-center bg-background px-5 py-10"><div className="w-full max-w-md"><Link to="/" className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground"><ArrowLeft className="size-4" />Kembali ke beranda</Link><h1 className="display text-4xl text-foreground">{title}</h1><p className="mt-2 text-sm text-muted-foreground">{subtitle}</p><div className="mt-8">{children}</div></div></section>
    </main>
  );
}

export function LoginPage() {
  const navigate = useNavigate(); const s = useDb(); const demoUser = s.users.find((user) => user.role === "umkm") ?? s.users[0]; const [email, setEmail] = useState(demoUser?.email ?? ""); const [password, setPassword] = useState(demoUser?.password ?? "");
  return <AuthShell title="Masuk ke DESANUSA" subtitle="Gunakan akun demo atau akun yang Anda buat."><form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (auth.login(email, password)) { toast.success("Berhasil masuk"); void navigate({ to: "/dashboard" }); } else toast.error("Email atau kata sandi tidak valid."); }}><FormInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /><FormInput label="Kata sandi" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /><Button type="submit" className="w-full" size="lg">Masuk</Button></form><div className="mt-5 flex justify-between text-sm"><Link to="/lupa-sandi" className="text-primary">Lupa sandi?</Link><Link to="/daftar" className="font-semibold text-primary">Daftar akun</Link></div></AuthShell>;
}

export function RegisterPage({ initialRole = "umkm" }: { initialRole?: Extract<Role, "umkm" | "mitra"> }) {
  const navigate = useNavigate(); const s = useDb(); const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [phone, setPhone] = useState(""); const [role, setRole] = useState<Role>(initialRole); const [villageId, setVillageId] = useState(s.villages[0]?.id ?? "");
  return <AuthShell title="Buat akun DESANUSA" subtitle="Pilih peran yang sesuai untuk Anda."><form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); auth.register({ name, email, password, phone, role, villageId: role === "umkm" ? villageId : undefined }); toast.success("Akun demo berhasil dibuat"); void navigate({ to: "/dashboard" }); }}><FormInput label="Nama lengkap" value={name} onChange={(e) => setName(e.target.value)} required /><FormInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /><FormInput label="Nomor telepon" value={phone} onChange={(e) => setPhone(e.target.value)} required /><FormInput label="Kata sandi" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /><FormSelect label="Jenis akun" value={role} onChange={(e) => setRole(e.target.value as Role)} options={PUBLIC_ROLES.map(({ role, label }) => ({ value: role, label }))} />{role === "umkm" && <FormSelect label="Desa" value={villageId} onChange={(e) => setVillageId(e.target.value)} options={s.villages.map((v) => ({value:v.id,label:v.name}))} />}<Button type="submit" className="mt-2 w-full" size="lg"><UserPlus /> Daftar</Button></form></AuthShell>;
}

export function ForgotPasswordPage() {
  const navigate = useNavigate(); const [email, setEmail] = useState("");
  return <AuthShell title="Lupa kata sandi" subtitle="Masukkan email akun demo Anda."><form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (email.trim()) void navigate({ to: "/reset-sandi", search: { email } }); }}><FormInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /><Button type="submit" className="w-full"><KeyRound />Lanjutkan reset</Button></form></AuthShell>;
}

export function ResetPasswordPage({ email = "" }: { email?: string }) {
  const navigate = useNavigate(); const [password, setPassword] = useState("");
  return <AuthShell title="Atur ulang kata sandi" subtitle="Simulasi reset untuk akun demo."><form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (auth.resetPassword(email, password)) { toast.success("Kata sandi diperbarui"); void navigate({ to: "/masuk" }); } else toast.error("Email tidak ditemukan."); }}><FormInput label="Kata sandi baru" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} /><Button type="submit" className="w-full">Simpan kata sandi</Button></form></AuthShell>;
}

export function SelectAccountPage() {
  return <AuthShell title="Pilih jenis akun" subtitle="Tentukan peran awal Anda di DESANUSA."><div className="grid gap-3">{PUBLIC_ROLES.map((role) => <Link key={role.role} to="/daftar" search={{ role: role.role }} className="rounded-2xl border border-border p-5 transition hover:border-primary"><p className="font-semibold">{role.label}</p><p className="mt-1 text-sm text-muted-foreground">{role.description}</p></Link>)}</div></AuthShell>;
}
