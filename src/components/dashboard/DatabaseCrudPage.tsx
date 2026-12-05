import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DataTable, type Column } from "@/components/common/DataTable";
import { ConfirmationDialog, Modal } from "@/components/common/Modal";
import { EmptyState } from "@/components/common/States";
import { FormInput, FormSelect, FormTextarea, type Option } from "@/components/forms/Fields";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "./PageHeader";
import type { User } from "@/types";

export type DatabaseCrudRow = Record<string, unknown> & { id: string };
export type DatabaseCrudValues = Record<string, string | boolean>;

export interface DatabaseCrudField {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "textarea" | "number" | "select" | "switch";
  required?: boolean;
  placeholder?: string;
  help?: string;
  min?: number;
  options?: (string | Option)[];
  loadOptions?: (user: User) => Promise<Option[]>;
}

export interface DatabaseCrudConfig {
  title: string;
  description: string;
  singular: string;
  columns: Column<DatabaseCrudRow>[];
  searchText: (row: DatabaseCrudRow) => string;
  fields: (
    user: NonNullable<ReturnType<typeof useAuth>["user"]>,
    row?: DatabaseCrudRow,
  ) => DatabaseCrudField[];
  list: () => Promise<DatabaseCrudRow[]>;
  create?: (values: DatabaseCrudValues) => Promise<void>;
  update?: (id: string, values: DatabaseCrudValues) => Promise<void>;
  archive?: (id: string) => Promise<void>;
  canCreate?: (user: NonNullable<ReturnType<typeof useAuth>["user"]>) => boolean;
  canEdit?: (user: NonNullable<ReturnType<typeof useAuth>["user"]>) => boolean;
  canArchive?: (user: NonNullable<ReturnType<typeof useAuth>["user"]>) => boolean;
  defaults?: (user: NonNullable<ReturnType<typeof useAuth>["user"]>) => DatabaseCrudValues;
  validate?: (values: DatabaseCrudValues) => string | undefined;
}

type FormState = { row?: DatabaseCrudRow };

function messageFrom(error: unknown): string {
  return error instanceof Error ? error.message : "Terjadi kesalahan saat menghubungi server.";
}

function valuesFor(
  fields: DatabaseCrudField[],
  row: DatabaseCrudRow | undefined,
  defaults: DatabaseCrudValues,
): DatabaseCrudValues {
  return Object.fromEntries(
    fields.map((field) => {
      const raw = row?.[field.name] ?? defaults[field.name];
      if (field.type === "switch") return [field.name, Boolean(raw)];
      return [field.name, raw === null || raw === undefined ? "" : String(raw)];
    }),
  );
}

export function DatabaseCrudPage({ config }: { config: DatabaseCrudConfig }) {
  const { user } = useAuth();
  const [rows, setRows] = useState<DatabaseCrudRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState<FormState | null>(null);
  const [values, setValues] = useState<DatabaseCrudValues>({});
  const [options, setOptions] = useState<Record<string, Option[]>>({});
  const [saving, setSaving] = useState(false);
  const [pendingArchive, setPendingArchive] = useState<DatabaseCrudRow | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setRows(await config.list());
    } catch (error) {
      setLoadError(messageFrom(error));
    } finally {
      setLoading(false);
    }
  }, [config]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const fields = user && form ? config.fields(user, form.row) : [];
  useEffect(() => {
    if (!form || !user) {
      setOptions({});
      return;
    }

    let active = true;
    const optionFields = config.fields(user, form.row).filter((field) => field.loadOptions);
    Promise.all(
      optionFields.map(async (field) => [field.name, await field.loadOptions!(user)] as const),
    )
      .then((loaded) => {
        if (active) setOptions(Object.fromEntries(loaded));
      })
      .catch((error: unknown) => {
        if (active) toast.error(messageFrom(error));
      });

    return () => {
      active = false;
    };
  }, [config, form, user]);

  if (!user) return null;

  const canCreate = Boolean(config.create && (config.canCreate?.(user) ?? true));
  const canEdit = Boolean(config.update && (config.canEdit?.(user) ?? true));
  const canArchive = Boolean(config.archive && (config.canArchive?.(user) ?? true));
  const openForm = (row?: DatabaseCrudRow) => {
    const nextForm = row ? { row } : {};
    const nextFields = config.fields(user, row);
    setForm(nextForm);
    setValues(valuesFor(nextFields, row, config.defaults?.(user) ?? {}));
    setOptions({});
  };
  const closeForm = () => setForm(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form) return;
    const validationError = config.validate?.(values);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setSaving(true);
    try {
      if (form.row) await config.update?.(form.row.id, values);
      else await config.create?.(values);
      toast.success(`${config.singular} berhasil ${form.row ? "diperbarui" : "ditambahkan"}.`);
      closeForm();
      await reload();
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setSaving(false);
    }
  };

  const archive = async () => {
    if (!pendingArchive || !config.archive) return;
    try {
      await config.archive(pendingArchive.id);
      toast.success(`${config.singular} berhasil diarsipkan.`);
      setPendingArchive(null);
      await reload();
    } catch (error) {
      toast.error(messageFrom(error));
    }
  };

  const renderField = (field: DatabaseCrudField) => {
    const value = values[field.name] ?? (field.type === "switch" ? false : "");
    const setValue = (next: string | boolean) =>
      setValues((current) => ({ ...current, [field.name]: next }));
    const optionsForField = options[field.name] ?? field.options ?? [];
    if (field.type === "select") {
      return (
        <FormSelect
          key={field.name}
          label={field.label}
          required={field.required}
          options={optionsForField}
          placeholder={field.placeholder ?? "Pilih…"}
          help={field.help}
          value={String(value)}
          onChange={(event) => setValue(event.target.value)}
        />
      );
    }
    if (field.type === "textarea") {
      return (
        <FormTextarea
          key={field.name}
          label={field.label}
          required={field.required}
          placeholder={field.placeholder}
          help={field.help}
          value={String(value)}
          onChange={(event) => setValue(event.target.value)}
        />
      );
    }
    if (field.type === "switch") {
      return (
        <label
          key={field.name}
          className="flex items-center gap-3 rounded-xl border border-input bg-card px-3.5 py-3 text-sm"
        >
          <input
            type="checkbox"
            className="size-4 accent-[var(--primary)]"
            checked={Boolean(value)}
            onChange={(event) => setValue(event.target.checked)}
          />
          <span className="font-medium">{field.label}</span>
          {field.help && <span className="text-xs text-muted-foreground">{field.help}</span>}
        </label>
      );
    }
    return (
      <FormInput
        key={field.name}
        label={field.label}
        type={field.type ?? "text"}
        required={field.required}
        min={field.type === "number" ? field.min : undefined}
        placeholder={field.placeholder}
        help={field.help}
        value={String(value)}
        onChange={(event) => setValue(event.target.value)}
      />
    );
  };

  const actions = (row: DatabaseCrudRow) => (
    <>
      {canEdit && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Ubah ${config.singular}`}
          onClick={() => openForm(row)}
        >
          <Pencil />
        </Button>
      )}
      {canArchive && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Arsipkan ${config.singular}`}
          className="text-destructive hover:text-destructive"
          onClick={() => setPendingArchive(row)}
        >
          <Trash2 />
        </Button>
      )}
    </>
  );

  return (
    <>
      <PageHeader
        title={config.title}
        description={config.description}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => void reload()}
              disabled={loading}
              aria-label="Muat ulang data"
            >
              <RefreshCw className={loading ? "animate-spin" : ""} /> Muat ulang
            </Button>
            {canCreate && (
              <Button onClick={() => openForm()}>
                <Plus /> Tambah {config.singular}
              </Button>
            )}
          </>
        }
      />
      {loadError && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {loadError}
        </p>
      )}
      {loading && rows.length === 0 ? (
        <EmptyState title="Memuat data…" description="Mengambil data terbaru dari server." />
      ) : (
        <DataTable
          rows={rows}
          columns={config.columns}
          searchText={config.searchText}
          searchPlaceholder={`Cari ${config.singular}…`}
          actions={canEdit || canArchive ? actions : undefined}
          emptyTitle={`Belum ada ${config.singular}`}
          emptyDescription={
            canCreate
              ? `Tambahkan ${config.singular} pertama Anda.`
              : "Belum ada data dalam cakupan akun ini."
          }
        />
      )}
      <Modal
        open={form !== null}
        onOpenChange={(open) => !open && closeForm()}
        title={`${form?.row ? "Ubah" : "Tambah"} ${config.singular}`}
        description="Perubahan disimpan ke database melalui API."
        size="lg"
      >
        {form && (
          <form onSubmit={(event) => void submit(event)} className="grid gap-4 sm:grid-cols-2">
            {fields.map(renderField)}
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Menyimpan…"
                  : form.row
                    ? "Simpan perubahan"
                    : `Tambah ${config.singular}`}
              </Button>
              <Button type="button" variant="ghost" onClick={closeForm} disabled={saving}>
                Batal
              </Button>
            </div>
          </form>
        )}
      </Modal>
      <ConfirmationDialog
        open={pendingArchive !== null}
        onOpenChange={(open) => !open && setPendingArchive(null)}
        title={`Arsipkan ${config.singular}?`}
        description="Data akan dinonaktifkan dan tidak lagi tampil sebagai data aktif."
        confirmLabel="Ya, arsipkan"
        destructive
        onConfirm={() => void archive()}
      />
    </>
  );
}
