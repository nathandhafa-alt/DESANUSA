import { Fragment, useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DataTable, type Column } from "@/components/common/DataTable";
import { ConfirmationDialog, Modal } from "@/components/common/Modal";
import { Photo } from "@/components/common/Photo";
import { EmptyState } from "@/components/common/States";
import { FormInput, FormSelect, FormTextarea, type Option } from "@/components/forms/Fields";
import { readImageAsDataUrl } from "@/components/forms/FileUpload";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "./PageHeader";
import { parseGoogleMapsCoordinates, publicImageUrl } from "@/services/villageData";
import type { User } from "@/types";

export type DatabaseCrudRow = Record<string, unknown> & { id: string };
export type DatabaseCrudValues = Record<string, string | boolean>;
type AuthenticatedUser = NonNullable<ReturnType<typeof useAuth>["user"]>;

export interface DatabaseCrudField {
  name: string;
  label: string;
  type?:
    | "text"
    | "email"
    | "url"
    | "tel"
    | "password"
    | "textarea"
    | "number"
    | "select"
    | "switch"
    | "image";
  required?: boolean;
  placeholder?: string;
  help?: string;
  min?: number;
  max?: number;
  step?: number | "any";
  options?: (string | Option)[];
  loadOptions?: (user: User, values: DatabaseCrudValues) => Promise<Option[]>;
  dependsOn?: string[];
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
  list: (user: AuthenticatedUser) => Promise<DatabaseCrudRow[]>;
  create?: (values: DatabaseCrudValues, user: AuthenticatedUser) => Promise<void>;
  update?: (id: string, values: DatabaseCrudValues) => Promise<void>;
  archive?: (id: string) => Promise<void>;
  showRowNumbers?: boolean;
  canCreate?: (user: AuthenticatedUser) => boolean;
  canEdit?: (user: AuthenticatedUser) => boolean;
  canArchive?: (user: AuthenticatedUser) => boolean;
  hasRowActions?: (user: AuthenticatedUser) => boolean;
  rowActions?: (row: DatabaseCrudRow, user: AuthenticatedUser, refresh: () => void) => ReactNode;
  defaults?: (user: AuthenticatedUser) => DatabaseCrudValues;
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
  const [readingImage, setReadingImage] = useState(false);
  const [pendingArchive, setPendingArchive] = useState<DatabaseCrudRow | null>(null);

  const reload = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setLoadError("");
    try {
      setRows(await config.list(user));
    } catch (error) {
      setLoadError(messageFrom(error));
    } finally {
      setLoading(false);
    }
  }, [config, user]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    const refreshWhenFocused = () => void reload();
    const intervalId = window.setInterval(() => {
      if (!document.hidden) void reload();
    }, 30_000);

    window.addEventListener("focus", refreshWhenFocused);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshWhenFocused);
    };
  }, [reload]);

  const fields = user && form ? config.fields(user, form.row) : [];
  const optionValuesKey = JSON.stringify(
    Object.fromEntries(
      Array.from(new Set(fields.flatMap((field) => field.dependsOn ?? []))).map((dependency) => [
        dependency,
        values[dependency] ?? "",
      ]),
    ),
  );
  useEffect(() => {
    if (!form || !user) {
      setOptions({});
      return;
    }

    let active = true;
    const optionValues = JSON.parse(optionValuesKey) as DatabaseCrudValues;
    const optionFields = config.fields(user, form.row).filter((field) => field.loadOptions);
    Promise.all(
      optionFields.map(
        async (field) => [field.name, await field.loadOptions!(user, optionValues)] as const,
      ),
    )
      .then((loaded) => {
        if (!active) return;
        setOptions(Object.fromEntries(loaded));

        const provinces = loaded.find(([name]) => name === "province_id")?.[1] ?? [];
        if (provinces.length === 1 && !String(optionValues.province_id ?? "").trim()) {
          setValues((current) =>
            String(current.province_id ?? "").trim()
              ? current
              : { ...current, province_id: provinces[0].value },
          );
        }
      })
      .catch((error: unknown) => {
        if (active) toast.error(messageFrom(error));
      });

    return () => {
      active = false;
    };
  }, [config, form, user, optionValuesKey]);

  if (!user) return null;

  const canCreate = Boolean(config.create && (config.canCreate?.(user) ?? true));
  const canEdit = Boolean(config.update && (config.canEdit?.(user) ?? true));
  const canArchive = Boolean(config.archive && (config.canArchive?.(user) ?? true));
  const canUseRowActions = Boolean(config.rowActions && (config.hasRowActions?.(user) ?? true));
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
      else await config.create?.(values, user);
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
    const setValue = (next: string | boolean) => {
      if (field.name === "province_id") {
        setOptions((current) => ({
          ...current,
          regency_id: [],
          district_id: [],
          village_id: [],
        }));
      } else if (field.name === "regency_id") {
        setOptions((current) => ({ ...current, district_id: [], village_id: [] }));
      } else if (field.name === "district_id") {
        setOptions((current) => ({ ...current, village_id: [] }));
      }
      setValues((current) => {
        const updates: DatabaseCrudValues = { [field.name]: next };
        if (field.name === "province_id") {
          updates.regency_id = "";
          updates.district_id = "";
          updates.village_id = "";
        } else if (field.name === "regency_id") {
          updates.district_id = "";
          updates.village_id = "";
        } else if (field.name === "district_id") {
          updates.village_id = "";
        } else if (field.name === "maps_url" && typeof next === "string") {
          const coordinates = parseGoogleMapsCoordinates(next);
          if (coordinates) {
            updates.latitude = String(coordinates.latitude);
            updates.longitude = String(coordinates.longitude);
          }
        }
        return { ...current, ...updates };
      });
    };
    const optionsForField = options[field.name] ?? field.options ?? [];
    if (field.type === "select") {
      return (
        <FormSelect
          key={field.name}
          label={field.label}
          required={field.required}
          disabled={Boolean(
            field.dependsOn?.some((dependency) => !String(values[dependency] ?? "").trim()),
          )}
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
    if (field.type === "image") {
      const image = publicImageUrl(value);
      return (
        <div key={field.name} className="space-y-2 sm:col-span-2">
          <label className="block text-sm font-medium" htmlFor={`upload-${field.name}`}>
            {field.label} {field.required && <span className="text-destructive">*</span>}
          </label>
          {image && (
            <div className="aspect-video w-full max-w-sm overflow-hidden rounded-xl border border-border bg-muted">
              <Photo src={image} alt={`Pratinjau ${field.label.toLowerCase()}`} />
            </div>
          )}
          <input
            id={`upload-${field.name}`}
            type="file"
            accept="image/*"
            required={field.required && !image}
            disabled={readingImage}
            className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-secondary file:px-4 file:py-2 file:font-medium file:text-foreground"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (!file) return;
              if (!file.type.startsWith("image/")) {
                toast.error("Pilih berkas foto dengan format gambar.");
                return;
              }
              setReadingImage(true);
              void readImageAsDataUrl(file)
                .then((dataUrl) => setValue(dataUrl))
                .catch((error: unknown) =>
                  toast.error(error instanceof Error ? error.message : "Foto tidak dapat dibaca."),
                )
                .finally(() => setReadingImage(false));
            }}
          />
          {field.help && <p className="text-xs text-muted-foreground">{field.help}</p>}
        </div>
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
      <Fragment key={field.name}>
        <FormInput
          label={field.label}
          type={field.type ?? "text"}
          required={field.required}
          min={field.type === "number" ? field.min : undefined}
          max={field.type === "number" ? field.max : undefined}
          step={field.type === "number" ? field.step : undefined}
          placeholder={field.placeholder}
          help={field.help}
          value={String(value)}
          onChange={(event) => setValue(event.target.value)}
        />
        {field.name === "maps_url" &&
          String(value).trim() &&
          !parseGoogleMapsCoordinates(String(value)) && (
            <p className="text-xs text-muted-foreground sm:col-span-2">
              Koordinat tidak terbaca dari tautan ini. Isi latitude dan longitude secara manual.
            </p>
          )}
        {field.name === "longitude" && (
          <p className="text-xs text-muted-foreground sm:col-span-2">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                String(values.latitude ?? "").trim() && String(values.longitude ?? "").trim()
                  ? `${String(values.latitude).trim()},${String(values.longitude).trim()}`
                  : String(values.address ?? "").trim() || "desa",
              )}`}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-primary underline underline-offset-2"
            >
              Buka Google Maps untuk memeriksa lokasi
            </a>
            {" · "}Pastikan titik, alamat, dan koordinat sesuai sebelum menyimpan.
          </p>
        )}
      </Fragment>
    );
  };

  const actions = (row: DatabaseCrudRow) => (
    <>
      {canUseRowActions && config.rowActions?.(row, user, () => void reload())}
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
          actions={canEdit || canArchive || canUseRowActions ? actions : undefined}
          showRowNumbers={config.showRowNumbers}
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
              <Button type="submit" disabled={saving || readingImage}>
                {saving
                  ? "Menyimpan…"
                  : readingImage
                    ? "Memproses foto…"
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
