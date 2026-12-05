import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Eye, ImagePlus, Pencil, Plus, Trash2 } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { DetailList, PageHeader, Panel } from "./PageHeader";
import { DataTable, type Column } from "@/components/common/DataTable";
import { ConfirmationDialog, Modal } from "@/components/common/Modal";
import { Photo } from "@/components/common/Photo";
import { EmptyState } from "@/components/common/States";
import { readImageAsDataUrl } from "@/components/forms/FileUpload";
import { FormInput, FormSelect, FormTextarea, type Option } from "@/components/forms/Fields";
import { Button } from "@/components/ui/button";
import { imageKeys, imageLabels } from "@/data/mock/images";
import { useAuth } from "@/hooks/use-auth";
import { db, useDb } from "@/services/store";
import type { CollectionKey, Db, Item, User } from "@/types";
import { uid } from "@/utils/format";

export interface CrudCtx {
  user: User;
  db: Db;
}

export interface CrudField {
  name: string;
  label: string;
  /** "list" = one entry per line, stored as string[]. "image" = pick from the photo library or upload. */
  type?: "text" | "email" | "password" | "textarea" | "number" | "select" | "date" | "image" | "list" | "switch";
  options?: (string | Option)[];
  required?: boolean;
  placeholder?: string;
  help?: string;
  min?: number;
  /** Span both form columns. */
  full?: boolean;
}

export interface CrudConfig<K extends CollectionKey> {
  collection: K;
  /** Dashboard page key, used for detail links: /dashboard/<page>/<id>. */
  page: string;
  title: string;
  description: string;
  /** Singular noun for buttons and toasts, e.g. "produk". */
  singular: string;
  idPrefix: string;
  /** Which records this user manages. */
  scope?: (item: Item<K>, ctx: CrudCtx) => boolean;
  /** Values merged into every new record (owner ids, village id…). */
  defaults?: (ctx: CrudCtx) => Partial<Item<K>>;
  fields: CrudField[] | ((ctx: CrudCtx) => CrudField[]);
  columns: Column<Item<K>>[];
  searchText: (row: Item<K>) => string;
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  /** Return a message to prevent saving invalid or conflicting values. */
  validate?: (values: Record<string, string | number | boolean>, ctx: CrudCtx, item?: Item<K>) => string | undefined;
  /** Extra per-row buttons. */
  rowActions?: (row: Item<K>) => ReactNode;
  /** Extra content on the detail page. */
  detailExtra?: (row: Item<K>, ctx: CrudCtx) => ReactNode;
}

type Values = Record<string, string | number | boolean>;
type Rec = Record<string, unknown>;

function resolveFields<K extends CollectionKey>(config: CrudConfig<K>, ctx: CrudCtx): CrudField[] {
  return typeof config.fields === "function" ? config.fields(ctx) : config.fields;
}

function toValues(fields: CrudField[], item: Rec | undefined): Values {
  const v: Values = {};
  for (const f of fields) {
    const raw = item?.[f.name];
    if (f.type === "list") v[f.name] = Array.isArray(raw) ? raw.join("\n") : "";
    else if (f.type === "switch") v[f.name] = Boolean(raw);
    else if (f.type === "number") v[f.name] = typeof raw === "number" ? raw : 0;
    else if (f.type === "image") v[f.name] = typeof raw === "string" && raw ? raw : (imageKeys[0] ?? "");
    else if (f.type === "password") v[f.name] = "";
    else v[f.name] = raw === undefined || raw === null ? "" : String(raw);
  }
  return v;
}

function fromValues(fields: CrudField[], v: Values): Rec {
  const out: Rec = {};
  for (const f of fields) {
    const raw = v[f.name];
    if (f.type === "list") out[f.name] = String(raw ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
    else if (f.type === "number") out[f.name] = Number(raw) || 0;
    else if (f.type === "switch") out[f.name] = Boolean(raw);
    else if (f.type === "password" && !raw) continue;
    else out[f.name] = typeof raw === "string" ? raw.trim() : raw;
  }
  return out;
}

/** Create/edit form generated from the config's fields, with validation. */
export function CrudForm<K extends CollectionKey>({ config, item, onDone, onCancel }: { config: CrudConfig<K>; item?: Item<K> | undefined; onDone: (saved: Item<K>) => void; onCancel?: () => void }) {
  const { user } = useAuth();
  const state = useDb();
  const fileRef = useRef<HTMLInputElement>(null);
  const [imageTarget, setImageTarget] = useState<string | null>(null);
  const ctx = user ? { user, db: state } : null;
  const fields = ctx ? resolveFields(config, ctx) : [];
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<Values>({ defaultValues: toValues(fields, item as unknown as Rec | undefined) });
  if (!ctx) return null;

  return (
    <form
      noValidate
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={handleSubmit((v) => {
        const data = fromValues(fields, v);
        const validationError = config.validate?.(v, ctx, item);
        if (validationError) {
          toast.error(validationError);
          return;
        }
        if (item) {
          db.update(config.collection, item.id, data as Partial<Item<K>>);
          toast.success(`Perubahan ${config.singular} disimpan`);
          onDone({ ...item, ...data } as Item<K>);
        } else {
          const created = { ...(config.defaults?.(ctx) ?? {}), ...data, id: uid(config.idPrefix) } as unknown as Item<K>;
          db.create(config.collection, created);
          toast.success(`${config.singular[0]?.toUpperCase()}${config.singular.slice(1)} ditambahkan`);
          onDone(created);
        }
      })}
    >
      {fields.map((f) => {
        const err = errors[f.name]?.message as string | undefined;
        const rules = { ...(f.required && (!item || f.type !== "password") ? { required: `${f.label} wajib diisi.` } : {}) };
        const wrap = f.full || f.type === "textarea" || f.type === "list" || f.type === "image" ? "sm:col-span-2" : "";
        if (f.type === "textarea" || f.type === "list")
          return <FormTextarea key={f.name} label={f.label} required={f.required} placeholder={f.placeholder} help={f.type === "list" ? (f.help ?? "Satu butir per baris.") : f.help} error={err} wrapClassName={wrap} rows={f.type === "list" ? 3 : 4} {...register(f.name, rules)} />;
        if (f.type === "select")
          return <FormSelect key={f.name} label={f.label} required={f.required} options={f.options ?? []} placeholder={f.placeholder ?? "Pilih…"} help={f.help} error={err} wrapClassName={wrap} {...register(f.name, rules)} />;
        if (f.type === "switch")
          return (
            <label key={f.name} className={`flex items-center gap-3 rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm ${wrap}`}>
              <input type="checkbox" className="size-4 accent-[var(--primary)]" {...register(f.name)} />
              <span className="font-medium">{f.label}</span>
              {f.help && <span className="text-xs text-muted-foreground">{f.help}</span>}
            </label>
          );
        if (f.type === "image") {
          const current = String(watch(f.name) ?? "");
          const custom = current.startsWith("data:");
          return (
            <div key={f.name} className={`${wrap} flex flex-col gap-3 sm:flex-row sm:items-end`}>
              <div className="size-24 shrink-0 overflow-hidden rounded-xl border border-border bg-muted"><Photo src={current} alt="Pratinjau foto" /></div>
              <FormSelect
                label={f.label} wrapClassName="flex-1"
                options={[...(custom ? [{ value: current, label: "Foto unggahan" }] : []), ...imageKeys.map((k) => ({ value: k, label: imageLabels[k] ?? k }))]}
                help="Pilih dari pustaka foto atau unggah foto sendiri."
                {...register(f.name)}
              />
              <Button type="button" variant="outline" onClick={() => { setImageTarget(f.name); fileRef.current?.click(); }}><ImagePlus /> Unggah</Button>
            </div>
          );
        }
        return (
          <FormInput
            key={f.name} label={f.label} required={f.required} placeholder={f.placeholder} help={f.help} error={err} wrapClassName={wrap}
            type={f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "email" ? "email" : f.type === "password" ? "password" : "text"}
            {...register(f.name, {
              ...rules,
              ...(f.type === "number" ? { min: { value: f.min ?? 0, message: `${f.label} minimal ${f.min ?? 0}.` } } : {}),
              ...(f.type === "email" ? { pattern: { value: /^\S+@\S+\.\S+$/, message: "Format email tidak valid." } } : {}),
            })}
          />
        );
      })}
      <input
        ref={fileRef} type="file" accept="image/*" className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file || !imageTarget) return;
          readImageAsDataUrl(file).then((url) => setValue(imageTarget, url, { shouldDirty: true })).catch(() => toast.error("Gambar tidak dapat dibaca"));
        }}
      />
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit">{item ? "Simpan perubahan" : `Tambah ${config.singular}`}</Button>
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Batal</Button>}
      </div>
    </form>
  );
}

function useScoped<K extends CollectionKey>(config: CrudConfig<K>) {
  const { user } = useAuth();
  const state = useDb();
  if (!user) return { ctx: null, rows: [] as Item<K>[] };
  const ctx: CrudCtx = { user, db: state };
  const all = state[config.collection] as Item<K>[];
  return { ctx, rows: config.scope ? all.filter((r) => config.scope?.(r, ctx)) : all };
}

/** Full management page: searchable table + add / edit / delete dialogs. */
export function CrudPage<K extends CollectionKey>({ config, headerActions }: { config: CrudConfig<K>; headerActions?: ReactNode }) {
  const { ctx, rows } = useScoped(config);
  const navigate = useNavigate();
  const [form, setForm] = useState<{ item?: Item<K> } | null>(null);
  const [del, setDel] = useState<Item<K> | null>(null);
  if (!ctx) return null;
  const canCreate = config.canCreate !== false;
  const canEdit = config.canEdit !== false;
  const canDelete = config.canDelete !== false;
  const open = (row: Item<K>) => void navigate({ to: "/dashboard/$page/$id", params: { page: config.page, id: row.id } });

  return (
    <>
      <PageHeader
        title={config.title}
        description={config.description}
        actions={
          <>
            {headerActions}
            {canCreate && <Button onClick={() => setForm({})}><Plus /> Tambah {config.singular}</Button>}
          </>
        }
      />
      <DataTable
        rows={rows}
        columns={config.columns}
        searchText={config.searchText}
        searchPlaceholder={`Cari ${config.singular}…`}
        onRowClick={open}
        emptyTitle={`Belum ada ${config.singular}`}
        emptyDescription={canCreate ? `Tambahkan ${config.singular} pertama Anda.` : ""}
        actions={(row) => (
          <>
            {config.rowActions?.(row)}
            <Button variant="ghost" size="icon" aria-label="Lihat detail" onClick={() => open(row)}><Eye /></Button>
            {canEdit && <Button variant="ghost" size="icon" aria-label="Ubah" onClick={() => setForm({ item: row })}><Pencil /></Button>}
            {canDelete && <Button variant="ghost" size="icon" aria-label="Hapus" className="text-destructive hover:text-destructive" onClick={() => setDel(row)}><Trash2 /></Button>}
          </>
        )}
      />
      <Modal open={form !== null} onOpenChange={(o) => !o && setForm(null)} title={form?.item ? `Ubah ${config.singular}` : `Tambah ${config.singular}`} size="lg">
        {form && <CrudForm key={form.item?.id ?? "new"} config={config} item={form.item} onDone={() => setForm(null)} onCancel={() => setForm(null)} />}
      </Modal>
      <ConfirmationDialog
        open={del !== null}
        onOpenChange={(o) => !o && setDel(null)}
        title={`Hapus ${config.singular}?`}
        description="Data yang dihapus tidak dapat dikembalikan."
        confirmLabel="Ya, hapus"
        destructive
        onConfirm={() => {
          if (del) {
            db.remove(config.collection, del.id);
            toast.success(`${config.singular[0]?.toUpperCase()}${config.singular.slice(1)} dihapus`);
          }
          setDel(null);
        }}
      />
    </>
  );
}

/** Standalone "add" page (e.g. Tambah Produk) that returns to the list after saving. */
export function CrudCreatePage<K extends CollectionKey>({ config, title }: { config: CrudConfig<K>; title: string }) {
  const navigate = useNavigate();
  const back = () => void navigate({ to: "/dashboard/$page", params: { page: config.page } });
  return (
    <>
      <PageHeader title={title} description={`Lengkapi formulir untuk menambahkan ${config.singular} baru.`} />
      <Panel className="max-w-3xl">
        <CrudForm config={config} onDone={back} onCancel={back} />
      </Panel>
    </>
  );
}

function display(f: CrudField, value: unknown): ReactNode {
  if (Array.isArray(value)) return value.length ? value.map((x) => `• ${String(x)}`).join("\n") : "—";
  if (f.type === "switch") return value ? "Ya" : "Tidak";
  if (f.type === "select" && f.options) {
    const o = f.options.find((x) => typeof x !== "string" && x.value === value);
    if (o && typeof o !== "string") return o.label;
  }
  if (typeof value === "number") return value.toLocaleString("id-ID");
  return value ? String(value) : "—";
}

/** Detail page for one record with edit and delete. */
export function CrudDetail<K extends CollectionKey>({ config, id }: { config: CrudConfig<K>; id: string }) {
  const { ctx, rows } = useScoped(config);
  const navigate = useNavigate();
  const [edit, setEdit] = useState(false);
  const [del, setDel] = useState(false);
  if (!ctx) return null;
  const item = rows.find((r) => r.id === id);
  const back = (
    <Button asChild variant="ghost" size="sm" className="mb-4">
      <Link to="/dashboard/$page" params={{ page: config.page }}><ArrowLeft /> Kembali ke {config.title.toLowerCase()}</Link>
    </Button>
  );
  if (!item) return <>{back}<EmptyState title="Data tidak ditemukan" description="Data mungkin sudah dihapus atau berada di luar wewenang Anda." /></>;
  const rec = item as unknown as Rec;
  const fields = resolveFields(config, ctx);
  const imageField = fields.find((f) => f.type === "image");
  const title = String(rec["title"] ?? rec["name"] ?? rec["label"] ?? config.singular);

  return (
    <>
      {back}
      <PageHeader
        title={title}
        description={`Detail ${config.singular}`}
        actions={
          <>
            {config.canEdit !== false && <Button variant="outline" onClick={() => setEdit(true)}><Pencil /> Ubah</Button>}
            {config.canDelete !== false && <Button variant="destructive" onClick={() => setDel(true)}><Trash2 /> Hapus</Button>}
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        {imageField && (
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-muted lg:col-span-1">
            <Photo src={String(rec[imageField.name] ?? "")} alt={title} />
          </div>
        )}
        <Panel className={imageField ? "lg:col-span-2" : "lg:col-span-3"}>
          <DetailList items={fields.filter((f) => f.type !== "image" && f.type !== "password").map((f) => ({ label: f.label, value: display(f, rec[f.name]) }))} />
        </Panel>
      </div>
      {config.detailExtra && <div className="mt-6">{config.detailExtra(item, ctx)}</div>}
      <Modal open={edit} onOpenChange={setEdit} title={`Ubah ${config.singular}`} size="lg">
        <CrudForm config={config} item={item} onDone={() => setEdit(false)} onCancel={() => setEdit(false)} />
      </Modal>
      <ConfirmationDialog
        open={del} onOpenChange={setDel} destructive confirmLabel="Ya, hapus"
        title={`Hapus ${config.singular}?`} description="Data yang dihapus tidak dapat dikembalikan."
        onConfirm={() => {
          db.remove(config.collection, item.id);
          toast.success("Data dihapus");
          void navigate({ to: "/dashboard/$page", params: { page: config.page } });
        }}
      />
    </>
  );
}
