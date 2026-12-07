import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { PageHeader, Panel } from "./PageHeader";
import { FormInput, FormTextarea } from "@/components/forms/Fields";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { db, useDb } from "@/services/store";
import { formatRegencyName, initials } from "@/utils/format";
import { ROLE_LABEL } from "@/utils/roles";

interface Values {
  name: string;
  email: string;
  phone: string;
  org: string;
  bio: string;
}

/** Account profile editor shared by citizen ("Profil Saya") and partner ("Profil Mitra"). */
export function ProfilePage({ title = "Profil Saya", orgLabel = "Organisasi / Instansi" }: { title?: string; orgLabel?: string }) {
  const { user } = useAuth();
  const villages = useDb().villages;
  const { register, handleSubmit, formState: { errors, isDirty }, reset } = useForm<Values>({
    values: { name: user?.name ?? "", email: user?.email ?? "", phone: user?.phone ?? "", org: user?.org ?? "", bio: user?.bio ?? "" },
  });
  if (!user) return null;
  const village = villages.find((v) => v.id === user.villageId);

  return (
    <>
      <PageHeader title={title} description="Perbarui data akun Anda. Perubahan tersimpan di perangkat ini." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="h-fit text-center">
          <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-gold text-2xl font-bold text-gold-foreground">{initials(user.name)}</span>
          <p className="mt-4 text-lg font-semibold">{user.name}</p>
          <p className="text-sm text-muted-foreground">{ROLE_LABEL[user.role]}</p>
          {village && <p className="mt-2 text-sm text-muted-foreground">{village.name}, {formatRegencyName(village.regency)}</p>}
          {user.district && <p className="mt-2 text-sm text-muted-foreground">Kec. {user.district}</p>}
          {!user.district && user.regency && <p className="mt-2 text-sm text-muted-foreground">{formatRegencyName(user.regency)}</p>}
        </Panel>
        <Panel title="Data akun" className="lg:col-span-2">
          <form
            noValidate
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={handleSubmit((v) => {
              db.update("users", user.id, v);
              toast.success("Profil diperbarui");
              reset(v);
            })}
          >
            <FormInput label="Nama lengkap" required error={errors.name?.message} {...register("name", { required: "Nama wajib diisi." })} />
            <FormInput label="Email" type="email" required error={errors.email?.message} {...register("email", { required: "Email wajib diisi.", pattern: { value: /^\S+@\S+\.\S+$/, message: "Format email tidak valid." } })} />
            <FormInput label="Nomor telepon" required error={errors.phone?.message} {...register("phone", { required: "Nomor telepon wajib diisi." })} />
            <FormInput label={orgLabel} {...register("org")} />
            <FormTextarea label="Tentang" wrapClassName="sm:col-span-2" placeholder="Ceritakan singkat tentang Anda atau organisasi Anda." {...register("bio")} />
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" disabled={!isDirty}>Simpan perubahan</Button>
              <Button type="button" variant="ghost" disabled={!isDirty} onClick={() => reset()}>Batalkan</Button>
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
