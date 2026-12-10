import { apiFetch, ApiException } from "@/lib/api";
import { Photo } from "@/components/common/Photo";
import { UmkmReviewActions } from "@/components/dashboard/UmkmReviewActions";
import type { User } from "@/types";
import type {
  DatabaseCrudConfig,
  DatabaseCrudField,
  DatabaseCrudRow,
  DatabaseCrudValues,
} from "@/components/dashboard/DatabaseCrudPage";
import type { Option } from "@/components/forms/Fields";
import { isGoogleMapsUrl, notifyVillageDataChanged, publicImageUrl } from "@/services/villageData";

type ApiRecord = Record<string, unknown> & { id: string | number };

function unwrapList(payload: unknown): unknown[] {
  if (!payload || typeof payload !== "object") {
    throw new ApiException("Format data dari server tidak valid.", 502);
  }
  const outer = payload as { success?: unknown; data?: unknown };
  if (outer.success === false) {
    throw new ApiException("Server menolak permintaan data.", 502);
  }
  let data = outer.data;
  if (data && typeof data === "object" && "data" in data && !Array.isArray(data)) {
    data = (data as { data: unknown }).data;
  }
  if (!Array.isArray(data)) {
    throw new ApiException("Server tidak mengembalikan daftar data.", 502);
  }
  return data;
}

async function list(path: string): Promise<DatabaseCrudRow[]> {
  const rows: DatabaseCrudRow[] = [];
  let page = 1;
  let lastPage = 1;
  do {
    const separator = path.includes("?") ? "&" : "?";
    const response = await apiFetch<unknown>(`${path}${separator}page=${page}`);
    const records = unwrapList(response);
    for (const record of records) {
      if (!record || typeof record !== "object" || !("id" in record)) {
        throw new ApiException("Data server tidak memiliki identitas yang valid.", 502);
      }
      rows.push({ ...(record as ApiRecord), id: String((record as ApiRecord).id) });
    }
    if (response && typeof response === "object" && "meta" in response) {
      const meta = (response as { meta?: { last_page?: unknown } }).meta;
      lastPage = Math.max(1, Number(meta?.last_page) || 1);
    }
    page += 1;
  } while (page <= lastPage);

  return rows;
}

async function mutate(
  path: string,
  method: "POST" | "PUT" | "DELETE",
  values?: Record<string, unknown>,
): Promise<void> {
  const response = await apiFetch<unknown>(path, {
    method,
    ...(values ? { body: JSON.stringify(values) } : {}),
  });
  if (
    response &&
    typeof response === "object" &&
    "success" in response &&
    (response as { success?: unknown }).success === false
  ) {
    throw new ApiException("Server tidak berhasil menyimpan perubahan.", 502);
  }
}

function numberOrNull(values: DatabaseCrudValues, key: string): number | null {
  const value = values[key];
  if (typeof value !== "string" || value.trim() === "") return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new ApiException(`Nilai ${key} tidak valid.`, 422);
  return parsed;
}

function stringValue(values: DatabaseCrudValues, key: string): string {
  const value = values[key];
  return typeof value === "string" ? value.trim() : "";
}

function statusLabel(value: unknown): string {
  const labels: Record<string, string> = {
    published: "Terbit",
    draft: "Draf",
    review: "Ditinjau",
    archived: "Diarsipkan",
    active: "Aktif",
    inactive: "Nonaktif",
    pending: "Menunggu",
    verified: "Terverifikasi",
    needs_revision: "Perlu revisi",
    rejected: "Ditolak",
    closed: "Ditutup",
    in_development: "Dalam pengembangan",
  };
  const key = String(value ?? "");
  return labels[key] ?? (key || "—");
}

function villageOption(row: DatabaseCrudRow): Option {
  const district = typeof row.district_name === "string" ? row.district_name : "";
  const regency = typeof row.regency_name === "string" ? row.regency_name : "";
  const province = typeof row.province_name === "string" ? row.province_name : "";
  const location = [district ? `Kec. ${district}` : "", regency, province]
    .filter(Boolean)
    .join(", ");
  const code = String(row.code ?? "").trim();

  return {
    value: row.id,
    label: [String(row.name ?? row.id), location, code ? `Kode ${code}` : `ID ${row.id}`]
      .filter(Boolean)
      .join(" — "),
  };
}

function villageOptions(user: User): Promise<Option[]> {
  const endpoint = ["desa", "kecamatan", "kabupaten", "provinsi", "super"].includes(user.role)
    ? "/admin/villages"
    : "/villages";
  return list(endpoint).then((rows) =>
    rows
      .filter((row) => row.is_active === true || Number(row.is_active) === 1)
      .filter((row) => user.role !== "desa" || String(row.id) === user.villageId)
      .map(villageOption),
  );
}

function unconnectedVillageRows(): Promise<DatabaseCrudRow[]> {
  return list("/admin/villages").then((rows) =>
    rows
      .filter((row) => row.is_active === true || Number(row.is_active) === 1)
      .filter((row) => row.is_connected !== true && Number(row.is_connected) !== 1),
  );
}

function unconnectedProvinceOptions(): Promise<Option[]> {
  return unconnectedVillageRows().then((rows) => {
    const options = new Map<string, Option>();
    for (const row of rows) {
      const id = String(row.province_id ?? "").trim();
      const name = String(row.province_name ?? "").trim();
      if (id && name && !options.has(id)) options.set(id, { value: id, label: name });
    }
    return Array.from(options.values()).sort((a, b) => a.label.localeCompare(b.label, "id"));
  });
}

function unconnectedDistrictOptions(_user: User, values: DatabaseCrudValues): Promise<Option[]> {
  const provinceId = stringValue(values, "province_id");
  if (!provinceId) return Promise.resolve([]);

  return unconnectedVillageRows().then((rows) => {
    const options = new Map<string, Option>();
    for (const row of rows) {
      if (String(row.province_id) !== provinceId) continue;
      const id = String(row.district_id ?? "").trim();
      const name = String(row.district_name ?? "").trim();
      const regency = String(row.regency_name ?? "").trim();
      if (id && name && !options.has(id)) {
        options.set(id, {
          value: id,
          label: [name, regency, `Kode ${id}`].filter(Boolean).join(" — "),
        });
      }
    }
    return Array.from(options.values()).sort((a, b) => a.label.localeCompare(b.label, "id"));
  });
}

function unconnectedVillageOptions(_user: User, values: DatabaseCrudValues): Promise<Option[]> {
  const districtId = stringValue(values, "district_id");
  if (!districtId) return Promise.resolve([]);

  return unconnectedVillageRows().then((rows) =>
    rows.filter((row) => String(row.district_id) === districtId).map(villageOption),
  );
}

function regionOptions(path: string): Promise<Option[]> {
  return list(path).then((rows) =>
    rows.map((row) => ({ value: row.id, label: String(row.name ?? row.id) })),
  );
}

function provinceOptions(): Promise<Option[]> {
  return regionOptions("/provinces");
}

function regencyOptions(_user: User, values: DatabaseCrudValues): Promise<Option[]> {
  const provinceId = stringValue(values, "province_id");
  return provinceId
    ? regionOptions(`/regencies?province_id=${encodeURIComponent(provinceId)}`)
    : Promise.resolve([]);
}

function districtOptions(_user: User, values: DatabaseCrudValues): Promise<Option[]> {
  const regencyId = stringValue(values, "regency_id");
  return regencyId
    ? regionOptions(`/districts?regency_id=${encodeURIComponent(regencyId)}`)
    : Promise.resolve([]);
}

function catalogOptions(path: string): Promise<Option[]> {
  return list(path).then((rows) =>
    rows.map((row) => ({ value: row.id, label: String(row.name ?? row.id) })),
  );
}

const isSuper = (user: User) => user.role === "super";
const isProvince = (user: User) => user.role === "provinsi";
const isVillageEditor = (user: User) => user.role === "desa" || isSuper(user);
const isContentEditor = (user: User) => isVillageEditor(user) || isProvince(user);
const villageDefault = (user: User): DatabaseCrudValues =>
  user.role === "desa" && user.villageId ? { village_id: user.villageId } : {};
const apiRoleForAppRole: Record<string, string> = {
  masyarakat: "tourist",
  umkm: "umkm_owner",
  mitra: "investor_partner",
  desa: "village_admin",
  kecamatan: "district_admin",
  kabupaten: "regency_admin",
  provinsi: "province_admin",
  super: "super_admin",
};

const villageField: DatabaseCrudField = {
  name: "village_id",
  label: "Desa",
  type: "select",
  required: true,
  loadOptions: villageOptions,
};

function rowValue(row: DatabaseCrudRow, key: string): string {
  const value = row[key];
  return value === null || value === undefined ? "—" : String(value);
}

function validateVillageLocation(values: DatabaseCrudValues): string | undefined {
  if (!values.province_id || !values.regency_id || !values.district_id) {
    return "Pilih provinsi, kabupaten/kota, dan kecamatan desa.";
  }
  if (!String(values.address ?? "").trim()) return "Alamat kantor desa wajib diisi.";
  const mapsUrl = stringValue(values, "maps_url");
  if (mapsUrl && !isGoogleMapsUrl(mapsUrl)) {
    return "Masukkan tautan Google Maps yang valid dan diawali https://.";
  }
  if (!String(values.contact_email ?? "").trim()) {
    return "Email kontak desa wajib diisi agar profil dapat diterbitkan.";
  }
  const latitude = String(values.latitude ?? "").trim();
  const longitude = String(values.longitude ?? "").trim();
  if (!latitude || !longitude) return "Alamat dan koordinat latitude serta longitude wajib diisi.";

  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    return "Latitude harus berupa angka antara -90 dan 90.";
  }
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    return "Longitude harus berupa angka antara -180 dan 180.";
  }
  return undefined;
}

function validateVillageProfile(values: DatabaseCrudValues): string | undefined {
  const mapsUrl = stringValue(values, "maps_url");
  if (!mapsUrl) return "Tautan Google Maps desa wajib diisi.";
  if (!isGoogleMapsUrl(mapsUrl)) {
    return "Masukkan tautan Google Maps yang valid dan diawali https://.";
  }
  if (values.status !== "published") return undefined;
  if (!String(values.address ?? "").trim()) return "Alamat kantor desa wajib diisi.";
  if (!String(values.contact_email ?? "").trim()) {
    return "Email kontak desa wajib diisi sebelum profil diterbitkan.";
  }
  const latitude = String(values.latitude ?? "").trim();
  const longitude = String(values.longitude ?? "").trim();
  if (!latitude || !longitude) {
    return "Latitude dan longitude wajib diisi sebelum profil diterbitkan.";
  }
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    return "Latitude harus berupa angka antara -90 dan 90.";
  }
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    return "Longitude harus berupa angka antara -180 dan 180.";
  }
  return undefined;
}

function statusField(name = "status", label = "Status"): DatabaseCrudField {
  return {
    name,
    label,
    type: "select",
    required: true,
    options: [
      { value: "draft", label: "Draf" },
      { value: "review", label: "Ditinjau" },
      { value: "published", label: "Terbit" },
      { value: "archived", label: "Arsip" },
    ],
  };
}

export const villageMasterCrud: DatabaseCrudConfig = {
  title: "Manajemen Desa",
  description:
    "Tambahkan desa beserta informasi profil awalnya, atau perbarui data yang sudah terdaftar.",
  singular: "desa",
  columns: [
    {
      key: "name",
      label: "Desa",
      render: (row) => <span className="font-semibold">{rowValue(row, "name")}</span>,
    },
    { key: "district_name", label: "Kecamatan", render: (row) => rowValue(row, "district_name") },
    {
      key: "regency_name",
      label: "Kabupaten/Kota",
      render: (row) => rowValue(row, "regency_name"),
    },
    {
      key: "population_count",
      label: "Penduduk",
      render: (row) =>
        row.population_count == null ? "—" : Number(row.population_count).toLocaleString("id-ID"),
    },
    {
      key: "area_hectares",
      label: "Luas (ha)",
      render: (row) =>
        row.area_hectares == null ? "—" : Number(row.area_hectares).toLocaleString("id-ID"),
    },
    { key: "code", label: "Kode", render: (row) => rowValue(row, "code") },
    {
      key: "is_connected",
      label: "Akun Admin",
      render: (row) => {
        const connected = Number(row.is_connected) === 1;
        return (
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
              connected
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "bg-muted text-muted-foreground"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${connected ? "bg-emerald-500" : "bg-muted-foreground/50"}`}
            />
            {connected ? "Akun terhubung" : "Belum terhubung"}
          </span>
        );
      },
    },
    {
      key: "is_active",
      label: "Status Desa",
      render: (row) => {
        const active = Number(row.is_active) === 1;
        return (
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              active ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"
            }`}
          >
            {active ? "Aktif" : "Nonaktif"}
          </span>
        );
      },
    },
  ],
  showRowNumbers: true,
  searchText: (row) =>
    `${row.name ?? ""} ${row.code ?? ""} ${row.district_name ?? ""} ${row.regency_name ?? ""}`,
  fields: (_user, row) => [
    { name: "name", label: "Nama desa", required: true },
    ...(!row
      ? [{ name: "code", label: "Kode desa", required: true } satisfies DatabaseCrudField]
      : []),
    {
      name: "province_id",
      label: "Provinsi",
      type: "select",
      required: true,
      loadOptions: provinceOptions,
    },
    {
      name: "regency_id",
      label: "Kabupaten/Kota",
      type: "select",
      required: true,
      dependsOn: ["province_id"],
      placeholder: "Pilih kabupaten/kota di Jawa Tengah",
      help: "Daftar kabupaten/kota dimuat dari data wilayah Jawa Tengah.",
      loadOptions: regencyOptions,
    },
    {
      name: "district_id",
      label: "Kecamatan",
      type: "select",
      required: true,
      dependsOn: ["regency_id"],
      placeholder: "Pilih kecamatan",
      help: "Daftar kecamatan akan menyesuaikan kabupaten/kota yang dipilih.",
      loadOptions: districtOptions,
    },
    {
      name: "image",
      label: "Foto desa",
      type: "image",
      required: !row || !String(row.image ?? "").trim(),
      help: "Foto wajib diunggah saat menambahkan desa. Desa yang belum memiliki foto juga wajib melengkapinya.",
    },
    { name: "history", label: "Sejarah desa", type: "textarea" },
    { name: "vision", label: "Visi", type: "textarea" },
    { name: "mission", label: "Misi", type: "textarea" },
    {
      name: "area_hectares",
      label: "Luas wilayah (hektare)",
      type: "number",
      min: 0,
      required: true,
    },
    { name: "population_count", label: "Jumlah penduduk", type: "number", min: 0, required: true },
    { name: "hamlet_count", label: "Jumlah dusun", type: "number", min: 0, required: true },
    { name: "address", label: "Alamat kantor desa", type: "textarea", required: true },
    {
      name: "maps_url",
      label: "Tautan Google Maps desa",
      type: "url",
      required: !row,
      placeholder: "Tempel tautan lokasi desa",
      help: "Wajib saat menambahkan desa. Tempel tautan pin kantor desa; koordinat akan terisi otomatis jika tersedia.",
    },
    { name: "contact_phone", label: "Telepon kantor" },
    {
      name: "contact_email",
      label: "Email kontak publik",
      type: "email",
      required: true,
      help: "Wajib diisi agar profil desa dapat ditampilkan kepada publik.",
    },
    {
      name: "latitude",
      label: "Latitude",
      type: "number",
      min: -90,
      max: 90,
      step: "any",
      help: "Klik kanan titik kantor desa di Google Maps untuk menyalin koordinat.",
    },
    {
      name: "longitude",
      label: "Longitude",
      type: "number",
      min: -180,
      max: 180,
      step: "any",
    },
    ...(row ? [{ name: "is_active", label: "Desa aktif", type: "switch" as const }] : []),
  ],
  list: () => list("/admin/villages"),
  create: async (values) => {
    await mutate("/admin/villages", "POST", {
      name: stringValue(values, "name"),
      code: stringValue(values, "code"),
      province_id: numberOrNull(values, "province_id"),
      regency_id: numberOrNull(values, "regency_id"),
      district_id: numberOrNull(values, "district_id"),
      image: stringValue(values, "image"),
      history: stringValue(values, "history") || null,
      vision: stringValue(values, "vision") || null,
      mission: stringValue(values, "mission") || null,
      area_hectares: numberOrNull(values, "area_hectares"),
      population_count: numberOrNull(values, "population_count"),
      hamlet_count: numberOrNull(values, "hamlet_count"),
      address: stringValue(values, "address"),
      maps_url: stringValue(values, "maps_url"),
      contact_phone: stringValue(values, "contact_phone") || null,
      contact_email: stringValue(values, "contact_email") || null,
      latitude: numberOrNull(values, "latitude"),
      longitude: numberOrNull(values, "longitude"),
    });
    notifyVillageDataChanged();
  },
  update: async (id, values) => {
    await mutate(`/admin/villages/${id}`, "PUT", {
      name: stringValue(values, "name"),
      is_active: Boolean(values.is_active),
      province_id: numberOrNull(values, "province_id"),
      regency_id: numberOrNull(values, "regency_id"),
      district_id: numberOrNull(values, "district_id"),
      history: stringValue(values, "history") || null,
      vision: stringValue(values, "vision") || null,
      mission: stringValue(values, "mission") || null,
      area_hectares: numberOrNull(values, "area_hectares"),
      population_count: numberOrNull(values, "population_count"),
      hamlet_count: numberOrNull(values, "hamlet_count"),
      address: stringValue(values, "address"),
      ...(stringValue(values, "image").startsWith("data:image/")
        ? { image: stringValue(values, "image") }
        : {}),
      ...(stringValue(values, "maps_url") ? { maps_url: stringValue(values, "maps_url") } : {}),
      contact_phone: stringValue(values, "contact_phone") || null,
      contact_email: stringValue(values, "contact_email") || null,
      latitude: numberOrNull(values, "latitude"),
      longitude: numberOrNull(values, "longitude"),
    });
    notifyVillageDataChanged();
  },
  archive: async (id) => {
    await mutate(`/admin/villages/${id}`, "DELETE");
    notifyVillageDataChanged();
  },
  canCreate: isSuper,
  canEdit: isSuper,
  canArchive: isSuper,
  validate: validateVillageLocation,
};

export const villageDirectoryCrud: DatabaseCrudConfig = {
  ...villageMasterCrud,
  create: undefined,
  update: undefined,
  archive: undefined,
  canCreate: () => false,
  canEdit: () => false,
  canArchive: () => false,
};

export const villageProfileCrud: DatabaseCrudConfig = {
  title: "Profil Desa",
  description: "Perbarui informasi dasar dan profil publik desa Anda.",
  singular: "profil desa",
  columns: [
    {
      key: "name",
      label: "Desa",
      render: (row) => <span className="font-semibold">{rowValue(row, "name")}</span>,
    },
    { key: "address", label: "Alamat", render: (row) => rowValue(row, "address") },
    {
      key: "population_count",
      label: "Penduduk",
      render: (row) =>
        row.population_count == null ? "—" : Number(row.population_count).toLocaleString("id-ID"),
    },
    { key: "contact_phone", label: "Telepon", render: (row) => rowValue(row, "contact_phone") },
    {
      key: "is_connected",
      label: "Koneksi",
      render: (row) => (row.is_connected ? "Terhubung" : "Belum terhubung"),
    },
    {
      key: "status",
      label: "Publikasi",
      render: (row) =>
        row.status === "published" ? "Terbit" : row.status === "archived" ? "Tidak terbit" : "Draf",
    },
  ],
  searchText: (row) => `${row.name ?? ""} ${row.address ?? ""}`,
  fields: () => [
    { name: "name", label: "Nama desa", required: true },
    {
      name: "image",
      label: "Foto profil desa",
      type: "image",
      help: "Wajib mengunggah foto sebelum menerbitkan profil.",
    },
    { name: "history", label: "Sejarah desa", type: "textarea" },
    { name: "vision", label: "Visi", type: "textarea" },
    { name: "mission", label: "Misi", type: "textarea" },
    { name: "area_hectares", label: "Luas wilayah (hektare)", type: "number", min: 0 },
    { name: "population_count", label: "Jumlah penduduk", type: "number", min: 0 },
    { name: "hamlet_count", label: "Jumlah dusun", type: "number", min: 0 },
    { name: "address", label: "Alamat kantor desa", type: "textarea", required: true },
    {
      name: "maps_url",
      label: "Tautan Google Maps desa",
      type: "url",
      required: true,
      placeholder: "Tempel tautan lokasi desa",
      help: "Wajib diisi. Tempel tautan pin lokasi desa; koordinat akan terisi otomatis jika tersedia.",
    },
    { name: "contact_phone", label: "Telepon kantor" },
    {
      name: "contact_email",
      label: "Email kontak publik",
      type: "email",
      help: "Wajib diisi saat profil desa diterbitkan.",
    },
    {
      name: "latitude",
      label: "Latitude",
      type: "number",
      min: -90,
      max: 90,
      step: "any",
      required: true,
      help: "Klik kanan titik kantor desa di Google Maps untuk menyalin koordinat.",
    },
    {
      name: "longitude",
      label: "Longitude",
      type: "number",
      min: -180,
      max: 180,
      step: "any",
      required: true,
    },
    {
      name: "status",
      label: "Status publikasi",
      type: "select",
      required: true,
      options: [
        { value: "draft", label: "Simpan sebagai draf" },
        { value: "published", label: "Terbitkan di halaman umum" },
        { value: "archived", label: "Tarik dari tampilan umum" },
      ],
      help: "Profil yang diterbitkan dan memiliki akun admin aktif akan tampil di halaman umum.",
    },
  ],
  list: () => list("/admin/villages"),
  update: async (id, values) => {
    await mutate(`/villages/${id}/profile`, "PUT", {
      name: stringValue(values, "name"),
      ...(stringValue(values, "image").startsWith("data:image/")
        ? { image: stringValue(values, "image") }
        : {}),
      history: stringValue(values, "history") || null,
      vision: stringValue(values, "vision") || null,
      mission: stringValue(values, "mission") || null,
      area_hectares: numberOrNull(values, "area_hectares"),
      population_count: numberOrNull(values, "population_count"),
      hamlet_count: numberOrNull(values, "hamlet_count"),
      address: stringValue(values, "address") || null,
      maps_url: stringValue(values, "maps_url"),
      contact_phone: stringValue(values, "contact_phone") || null,
      contact_email: stringValue(values, "contact_email") || null,
      latitude: numberOrNull(values, "latitude"),
      longitude: numberOrNull(values, "longitude"),
      status: stringValue(values, "status") || "draft",
    });
    notifyVillageDataChanged();
  },
  canEdit: (user) => user.role === "desa" || isSuper(user),
  validate: validateVillageProfile,
};

export const auditLogCrud: DatabaseCrudConfig = {
  title: "Log Audit",
  description: "Riwayat perubahan administrasi yang tercatat di database.",
  singular: "log",
  columns: [
    { key: "action", label: "Aktivitas", render: (row) => rowValue(row, "action") },
    { key: "user_name", label: "Pengguna", render: (row) => rowValue(row, "user_name") },
    {
      key: "auditable_type",
      label: "Jenis data",
      render: (row) => rowValue(row, "auditable_type"),
    },
    { key: "auditable_id", label: "ID data", render: (row) => rowValue(row, "auditable_id") },
    { key: "created_at", label: "Waktu", render: (row) => rowValue(row, "created_at") },
  ],
  searchText: (row) => `${row.action ?? ""} ${row.user_name ?? ""} ${row.auditable_type ?? ""}`,
  fields: () => [],
  list: () => list("/admin/audit-logs"),
};

const userEditFields: DatabaseCrudField[] = [
  { name: "name", label: "Nama lengkap", required: true },
  { name: "phone", label: "Nomor telepon" },
  { name: "is_active", label: "Akun aktif", type: "switch" },
];

function userCreateFields(): DatabaseCrudField[] {
  return [
    { name: "name", label: "Nama lengkap", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    {
      name: "password",
      label: "Kata sandi awal",
      type: "password",
      required: true,
      help: "Minimal 8 karakter.",
    },
    { name: "phone", label: "Nomor telepon" },
    {
      name: "role",
      label: "Peran",
      type: "select",
      required: true,
      options: [
        { value: "masyarakat", label: "Masyarakat" },
        { value: "umkm", label: "Pemilik UMKM" },
        { value: "mitra", label: "Mitra" },
        { value: "desa", label: "Admin Desa" },
        { value: "kecamatan", label: "Admin Kecamatan" },
        { value: "kabupaten", label: "Admin Kabupaten/Kota" },
        { value: "provinsi", label: "Admin Provinsi" },
        { value: "super", label: "Super Admin" },
      ],
    },
    {
      name: "scope_type",
      label: "Tipe cakupan",
      type: "select",
      required: true,
      options: [
        { value: "global", label: "Global" },
        { value: "village", label: "Desa" },
        { value: "district", label: "Kecamatan" },
        { value: "regency", label: "Kabupaten/Kota" },
        { value: "province", label: "Provinsi" },
      ],
    },
    { ...villageField, required: false },
    {
      name: "scope_id",
      label: "ID cakupan (untuk kecamatan/kabupaten/provinsi)",
      type: "number",
      min: 1,
    },
  ];
}

function validateUser(values: DatabaseCrudValues): string | undefined {
  const role = String(values.role ?? "");
  const expectedScope: Record<string, string> = {
    umkm: "village",
    desa: "village",
    kecamatan: "district",
    kabupaten: "regency",
    provinsi: "province",
    super: "global",
  };
  const requiredScope = expectedScope[role];
  if (requiredScope && values.scope_type !== requiredScope) {
    return `Peran ${role} harus menggunakan cakupan ${requiredScope}.`;
  }
  if (values.scope_type === "village" && !values.village_id) return "Pilih desa untuk akun ini.";
  if (["district", "regency", "province"].includes(String(values.scope_type)) && !values.scope_id) {
    return "Masukkan ID cakupan wilayah untuk akun regional.";
  }
  return undefined;
}

function userPayload(values: DatabaseCrudValues): Record<string, unknown> {
  const role = String(values.role ?? "");
  const villageId = numberOrNull(values, "village_id");
  const scopeType = String(values.scope_type ?? "global");
  let scopeId = numberOrNull(values, "scope_id");
  if (scopeType === "village") scopeId = villageId;
  return {
    name: stringValue(values, "name"),
    email: stringValue(values, "email"),
    password: stringValue(values, "password"),
    phone: stringValue(values, "phone") || null,
    role: apiRoleForAppRole[role] ?? role,
    scope_type: scopeType,
    scope_id: scopeType === "global" ? null : scopeId,
    village_id: scopeType === "village" ? villageId : null,
  };
}

export const userCrud: DatabaseCrudConfig = {
  title: "Manajemen Pengguna",
  description: "Buat dan kelola akun. Pembuatan akun hanya dapat dilakukan Super Admin.",
  singular: "pengguna",
  columns: [
    {
      key: "name",
      label: "Pengguna",
      render: (row) => (
        <div>
          <p className="font-semibold">{rowValue(row, "name")}</p>
          <p className="text-xs text-muted-foreground">{rowValue(row, "email")}</p>
        </div>
      ),
    },
    { key: "role_label", label: "Peran", render: (row) => rowValue(row, "role_label") },
    { key: "village_id", label: "ID Desa", render: (row) => rowValue(row, "village_id") },
    { key: "is_active", label: "Status", render: (row) => (row.is_active ? "Aktif" : "Nonaktif") },
  ],
  searchText: (row) =>
    `${row.name ?? ""} ${row.email ?? ""} ${row.role_name ?? ""} ${row.village_id ?? ""}`,
  fields: (_user, row) => (row ? userEditFields : userCreateFields()),
  list: () => list("/admin/users"),
  create: async (values) => {
    await mutate("/admin/users", "POST", userPayload(values));
    notifyVillageDataChanged();
  },
  update: async (id, values) => {
    await mutate(`/admin/users/${id}`, "PUT", {
      name: stringValue(values, "name"),
      phone: stringValue(values, "phone") || null,
      is_active: Boolean(values.is_active),
    });
    notifyVillageDataChanged();
  },
  archive: async (id) => {
    await mutate(`/admin/users/${id}`, "DELETE");
    notifyVillageDataChanged();
  },
  canCreate: isSuper,
  canEdit: (user) => isSuper(user) || user.role === "desa",
  canArchive: (user) => isSuper(user) || user.role === "desa",
  defaults: () => ({ role: "masyarakat", scope_type: "global", is_active: true }),
  validate: validateUser,
};

export const villageAccountCrud: DatabaseCrudConfig = {
  ...userCrud,
  title: "Akun Desa",
  description:
    "Pilih desa yang belum terhubung, lalu masukkan nama, email, dan kata sandi awal. Akun tersimpan di database dan otomatis terhubung ke desa.",
  singular: "akun desa",
  columns: userCrud.columns.filter((column) => column.key !== "role_label"),
  fields: (_user, row) =>
    row
      ? userEditFields
      : [
          { name: "name", label: "Nama lengkap", required: true },
          { name: "email", label: "Email", type: "email", required: true },
          {
            name: "password",
            label: "Kata sandi awal",
            type: "password",
            required: true,
            help: "Kata sandi disimpan dengan hash aman dan tidak dapat dilihat kembali.",
          },
          { name: "phone", label: "Nomor telepon" },
          {
            name: "province_id",
            label: "Provinsi",
            type: "select",
            required: true,
            loadOptions: unconnectedProvinceOptions,
          },
          {
            name: "district_id",
            label: "Kecamatan",
            type: "select",
            required: true,
            dependsOn: ["province_id"],
            loadOptions: unconnectedDistrictOptions,
          },
          {
            ...villageField,
            dependsOn: ["district_id"],
            loadOptions: unconnectedVillageOptions,
          },
        ],
  list: () =>
    list("/admin/users").then((rows) => rows.filter((row) => row.role_name === "village_admin")),
  create: async (values) => {
    await mutate("/admin/users", "POST", {
      name: stringValue(values, "name"),
      email: stringValue(values, "email"),
      password: stringValue(values, "password"),
      phone: stringValue(values, "phone") || null,
      role: "village_admin",
      scope_type: "village",
      scope_id: numberOrNull(values, "village_id"),
      village_id: numberOrNull(values, "village_id"),
    });
    notifyVillageDataChanged();
  },
  defaults: () => ({ is_active: true }),
  validate: (values) => {
    if (!values.province_id) return "Pilih provinsi untuk akun ini.";
    if (!values.district_id) return "Pilih kecamatan untuk akun ini.";
    if (!values.village_id) return "Pilih desa untuk akun ini.";
    return undefined;
  },
};

export const villageStaffCrud: DatabaseCrudConfig = {
  ...userCrud,
  title: "Staf Desa",
  description:
    "Admin Desa mengelola staf di desanya; Super Admin dapat mengelola staf lintas desa.",
  singular: "staf",
  fields: (user, row) =>
    row
      ? userEditFields
      : [
          { name: "name", label: "Nama lengkap", required: true },
          { name: "email", label: "Email", type: "email", required: true },
          { name: "password", label: "Kata sandi awal", type: "password", required: true },
          { name: "phone", label: "Nomor telepon" },
          ...(isSuper(user) ? [villageField] : []),
        ],
  create: async (values, user) => {
    const villageId = isSuper(user) ? numberOrNull(values, "village_id") : null;
    await mutate("/admin/users", "POST", {
      name: stringValue(values, "name"),
      email: stringValue(values, "email"),
      password: stringValue(values, "password"),
      phone: stringValue(values, "phone") || null,
      role: "village_staff",
      scope_type: "village",
      ...(villageId ? { scope_id: villageId, village_id: villageId } : {}),
    });
    notifyVillageDataChanged();
  },
  list: () =>
    list("/admin/users").then((rows) => rows.filter((row) => row.role_name === "village_staff")),
  canCreate: (user) => isSuper(user) || user.role === "desa",
  canEdit: (user) => isSuper(user) || user.role === "desa",
  canArchive: (user) => isSuper(user) || user.role === "desa",
  validate: undefined,
};

const tourismCreateFields: DatabaseCrudField[] = [
  { name: "name", label: "Nama destinasi", required: true },
  villageField,
  {
    name: "image",
    label: "Foto destinasi",
    type: "image",
    required: true,
    help: "Foto wajib dilampirkan sebelum pengajuan dikirim.",
  },
  { name: "description", label: "Deskripsi", type: "textarea" },
  {
    name: "submission_note",
    label: "Pesan untuk Super Admin (opsional)",
    type: "textarea",
    help: "Sertakan keterangan tambahan yang hanya dilihat saat peninjauan.",
  },
  { name: "address", label: "Alamat", type: "textarea" },
  { name: "ticket_price", label: "Harga tiket", type: "number", min: 0 },
  { name: "operational_hours", label: "Jam operasional" },
  { name: "access_info", label: "Informasi akses", type: "textarea" },
  {
    name: "tourism_category_id",
    label: "Kategori wisata",
    type: "select",
    loadOptions: () => catalogOptions("/tourism-categories"),
  },
  statusField("publication_status", "Status publikasi"),
];

const tourismEditFields: DatabaseCrudField[] = [
  { name: "name", label: "Nama destinasi", required: true },
  {
    name: "image",
    label: "Foto destinasi",
    type: "image",
    help: "Unggah foto baru jika ingin mengganti foto saat ini.",
  },
  { name: "description", label: "Deskripsi", type: "textarea" },
  { name: "address", label: "Alamat", type: "textarea" },
  { name: "ticket_price", label: "Harga tiket", type: "number", min: 0 },
  { name: "operational_hours", label: "Jam operasional" },
  {
    name: "tourism_category_id",
    label: "Kategori wisata",
    type: "select",
    loadOptions: () => catalogOptions("/tourism-categories"),
  },
  {
    name: "operation_status",
    label: "Status operasional",
    type: "select",
    options: ["active", "inactive", "in_development"],
  },
  statusField("publication_status", "Status publikasi"),
];

export const tourismCrud: DatabaseCrudConfig = {
  title: "Destinasi Wisata",
  description: "Kelola destinasi wisata dan status publikasinya pada database.",
  singular: "destinasi",
  columns: [
    {
      key: "name",
      label: "Destinasi",
      render: (row) => (
        <div>
          <p className="font-semibold">{rowValue(row, "name")}</p>
          <p className="text-xs text-muted-foreground">{rowValue(row, "category_name")}</p>
        </div>
      ),
    },
    { key: "village_name", label: "Desa", render: (row) => rowValue(row, "village_name") },
    {
      key: "publication_status",
      label: "Publikasi",
      render: (row) => statusLabel(row.publication_status),
    },
  ],
  searchText: (row) =>
    `${row.name ?? ""} ${row.village_name ?? ""} ${row.category_name ?? ""} ${row.publication_status ?? ""}`,
  fields: (_user, row) => (row ? tourismEditFields : tourismCreateFields),
  list: () => list("/admin/tourism?all_status=1&per_page=100"),
  create: async (values) => {
    await mutate("/tourism", "POST", {
      name: stringValue(values, "name"),
      village_id: numberOrNull(values, "village_id"),
      image: stringValue(values, "image"),
      submission_note: stringValue(values, "submission_note") || null,
      description: stringValue(values, "description") || null,
      address: stringValue(values, "address") || null,
      ticket_price: numberOrNull(values, "ticket_price"),
      operational_hours: stringValue(values, "operational_hours") || null,
      access_info: stringValue(values, "access_info") || null,
      tourism_category_id: numberOrNull(values, "tourism_category_id"),
      publication_status: stringValue(values, "publication_status") || "draft",
    });
    notifyVillageDataChanged();
  },
  update: async (id, values) => {
    await mutate(`/tourism/${id}`, "PUT", {
      name: stringValue(values, "name"),
      ...(stringValue(values, "image").startsWith("data:image/")
        ? { image: stringValue(values, "image") }
        : {}),
      description: stringValue(values, "description") || null,
      address: stringValue(values, "address") || null,
      ticket_price: numberOrNull(values, "ticket_price"),
      operational_hours: stringValue(values, "operational_hours") || null,
      tourism_category_id: numberOrNull(values, "tourism_category_id"),
      operation_status: stringValue(values, "operation_status"),
      publication_status: stringValue(values, "publication_status"),
    });
    notifyVillageDataChanged();
  },
  archive: async (id) => {
    await mutate(`/tourism/${id}`, "DELETE");
    notifyVillageDataChanged();
  },
  defaults: villageDefault,
  canCreate: isContentEditor,
  canEdit: isContentEditor,
  canArchive: isContentEditor,
};

const potentialCategories = [
  { value: "agriculture", label: "Pertanian" },
  { value: "plantation", label: "Perkebunan" },
  { value: "fishery", label: "Perikanan" },
  { value: "livestock", label: "Peternakan" },
  { value: "natural_resources", label: "Sumber daya alam" },
  { value: "local_craft", label: "Kerajinan lokal" },
  { value: "culture_tradition", label: "Budaya dan tradisi" },
  { value: "human_resources", label: "Sumber daya manusia" },
  { value: "education", label: "Pendidikan" },
  { value: "other_economy", label: "Ekonomi lainnya" },
];

const potentialFields: DatabaseCrudField[] = [
  { name: "title", label: "Nama potensi", required: true },
  villageField,
  {
    name: "category",
    label: "Kategori",
    type: "select",
    required: true,
    options: potentialCategories,
  },
  {
    name: "image",
    label: "Foto potensi desa",
    type: "image",
    required: true,
    help: "Unggah foto JPEG yang sesuai dengan potensi desa.",
  },
  { name: "description", label: "Deskripsi", type: "textarea" },
  { name: "current_condition", label: "Kondisi saat ini", type: "textarea" },
  { name: "development_status", label: "Status pengembangan" },
  { name: "development_needs", label: "Kebutuhan pengembangan", type: "textarea" },
  { name: "estimated_scale", label: "Skala potensi" },
  { name: "location_details", label: "Lokasi", type: "textarea" },
  statusField(),
];

const potentialEditFields = potentialFields
  .filter((field) => field.name !== "village_id")
  .map((field) => (field.name === "image" ? { ...field, required: false } : field));

export const potentialCrud: DatabaseCrudConfig = {
  title: "Potensi Desa",
  description: "Kelola potensi dan kebutuhan pengembangannya.",
  singular: "potensi",
  columns: [
    {
      key: "title",
      label: "Potensi",
      render: (row) => <span className="font-semibold">{rowValue(row, "title")}</span>,
    },
    { key: "category", label: "Kategori", render: (row) => rowValue(row, "category") },
    { key: "village_name", label: "Desa", render: (row) => rowValue(row, "village_name") },
    { key: "status", label: "Status", render: (row) => statusLabel(row.status) },
  ],
  searchText: (row) =>
    `${row.title ?? ""} ${row.category ?? ""} ${row.village_name ?? ""} ${row.status ?? ""}`,
  fields: (_user, row) => (row ? potentialEditFields : potentialFields),
  list: () => list("/admin/potentials?all_status=1&per_page=100"),
  create: async (values) => {
    await mutate("/potentials", "POST", {
      title: stringValue(values, "title"),
      village_id: numberOrNull(values, "village_id"),
      category: stringValue(values, "category"),
      image: stringValue(values, "image"),
      description: stringValue(values, "description") || null,
      current_condition: stringValue(values, "current_condition") || null,
      development_status: stringValue(values, "development_status") || null,
      development_needs: stringValue(values, "development_needs") || null,
      estimated_scale: stringValue(values, "estimated_scale") || null,
      location_details: stringValue(values, "location_details") || null,
      status: stringValue(values, "status") || "draft",
    });
    notifyVillageDataChanged();
  },
  update: async (id, values) => {
    await mutate(`/potentials/${id}`, "PUT", {
      title: stringValue(values, "title"),
      category: stringValue(values, "category"),
      ...(stringValue(values, "image").startsWith("data:image/")
        ? { image: stringValue(values, "image") }
        : {}),
      description: stringValue(values, "description") || null,
      current_condition: stringValue(values, "current_condition") || null,
      development_status: stringValue(values, "development_status") || null,
      development_needs: stringValue(values, "development_needs") || null,
      estimated_scale: stringValue(values, "estimated_scale") || null,
      location_details: stringValue(values, "location_details") || null,
      status: stringValue(values, "status"),
    });
    notifyVillageDataChanged();
  },
  archive: async (id) => {
    await mutate(`/potentials/${id}`, "DELETE");
    notifyVillageDataChanged();
  },
  defaults: villageDefault,
  canCreate: isContentEditor,
  canEdit: isContentEditor,
  canArchive: isContentEditor,
};

const opportunityCreateFields: DatabaseCrudField[] = [
  { name: "title", label: "Nama peluang", required: true },
  villageField,
  {
    name: "image",
    label: "Foto kemitraan",
    type: "image",
    required: true,
    help: "Unggah foto JPEG untuk kemitraan ini.",
  },
  { name: "description", label: "Deskripsi", type: "textarea" },
  { name: "cooperation_scheme", label: "Skema kerja sama" },
  { name: "estimated_cost", label: "Estimasi biaya", type: "number", min: 0 },
  statusField(),
];

const opportunityEditFields = opportunityCreateFields
  .filter((field) => field.name !== "village_id")
  .map((field) => (field.name === "image" ? { ...field, required: false } : field));

export const opportunityCrud: DatabaseCrudConfig = {
  title: "Peluang Investasi",
  description: "Kelola peluang investasi dan kemitraan dalam cakupan wilayah.",
  singular: "peluang",
  columns: [
    {
      key: "title",
      label: "Peluang",
      render: (row) => <span className="font-semibold">{rowValue(row, "title")}</span>,
    },
    { key: "village_name", label: "Desa", render: (row) => rowValue(row, "village_name") },
    {
      key: "estimated_cost",
      label: "Estimasi",
      render: (row) =>
        row.estimated_cost ? `Rp ${Number(row.estimated_cost).toLocaleString("id-ID")}` : "—",
    },
    { key: "status", label: "Status", render: (row) => statusLabel(row.status) },
  ],
  searchText: (row) => `${row.title ?? ""} ${row.village_name ?? ""} ${row.status ?? ""}`,
  fields: (_user, row) => (row ? opportunityEditFields : opportunityCreateFields),
  list: () => list("/admin/opportunities?all_status=1&per_page=100"),
  create: async (values) => {
    await mutate("/opportunities", "POST", {
      title: stringValue(values, "title"),
      village_id: numberOrNull(values, "village_id"),
      image: stringValue(values, "image"),
      description: stringValue(values, "description") || null,
      cooperation_scheme: stringValue(values, "cooperation_scheme") || null,
      estimated_cost: numberOrNull(values, "estimated_cost"),
      status: stringValue(values, "status") || "draft",
    });
    notifyVillageDataChanged();
  },
  update: async (id, values) => {
    await mutate(`/opportunities/${id}`, "PUT", {
      title: stringValue(values, "title"),
      ...(stringValue(values, "image").startsWith("data:image/")
        ? { image: stringValue(values, "image") }
        : {}),
      description: stringValue(values, "description") || null,
      cooperation_scheme: stringValue(values, "cooperation_scheme") || null,
      estimated_cost: numberOrNull(values, "estimated_cost"),
      status: stringValue(values, "status"),
    });
    notifyVillageDataChanged();
  },
  archive: async (id) => {
    await mutate(`/opportunities/${id}`, "DELETE");
    notifyVillageDataChanged();
  },
  defaults: villageDefault,
  canCreate: isContentEditor,
  canEdit: isContentEditor,
  canArchive: isContentEditor,
};

const newsCreateFields: DatabaseCrudField[] = [
  { name: "title", label: "Judul berita", required: true },
  villageField,
  { name: "summary", label: "Ringkasan", type: "textarea" },
  { name: "content", label: "Isi berita", type: "textarea", required: true },
  {
    name: "image",
    label: "Foto berita",
    type: "image",
    required: true,
    help: "Unggah foto JPEG untuk berita ini.",
  },
  statusField(),
];

const newsEditFields = newsCreateFields
  .filter((field) => field.name !== "village_id")
  .map((field) => (field.name === "image" ? { ...field, required: false } : field));

export const newsCrud: DatabaseCrudConfig = {
  title: "Berita Desa",
  description: "Buat dan kelola berita desa beserta status publikasinya.",
  singular: "berita",
  columns: [
    {
      key: "title",
      label: "Judul",
      render: (row) => <span className="font-semibold">{rowValue(row, "title")}</span>,
    },
    { key: "village_name", label: "Desa", render: (row) => rowValue(row, "village_name") },
    { key: "status", label: "Status", render: (row) => statusLabel(row.status) },
    { key: "created_at", label: "Dibuat", render: (row) => rowValue(row, "created_at") },
  ],
  searchText: (row) => `${row.title ?? ""} ${row.village_name ?? ""} ${row.status ?? ""}`,
  fields: (_user, row) => (row ? newsEditFields : newsCreateFields),
  list: () => list("/admin/news?all_status=1"),
  create: async (values) => {
    await mutate("/news", "POST", {
      title: stringValue(values, "title"),
      village_id: numberOrNull(values, "village_id"),
      summary: stringValue(values, "summary") || null,
      content: stringValue(values, "content"),
      image: stringValue(values, "image"),
      status: stringValue(values, "status") || "draft",
    });
    notifyVillageDataChanged();
  },
  update: async (id, values) => {
    await mutate(`/news/${id}`, "PUT", {
      title: stringValue(values, "title"),
      summary: stringValue(values, "summary") || null,
      content: stringValue(values, "content"),
      ...(stringValue(values, "image").startsWith("data:image/")
        ? { image: stringValue(values, "image") }
        : {}),
      status: stringValue(values, "status"),
    });
    notifyVillageDataChanged();
  },
  archive: async (id) => {
    await mutate(`/news/${id}`, "DELETE");
    notifyVillageDataChanged();
  },
  defaults: villageDefault,
  canCreate: isContentEditor,
  canEdit: isContentEditor,
  canArchive: isContentEditor,
};

const umkmCreateFields: DatabaseCrudField[] = [
  { name: "name", label: "Nama UMKM", required: true },
  villageField,
  { name: "description", label: "Deskripsi", type: "textarea" },
  { name: "address", label: "Alamat", type: "textarea" },
  {
    name: "umkm_category_id",
    label: "Kategori UMKM",
    type: "select",
    loadOptions: () => catalogOptions("/umkm-categories"),
  },
  {
    name: "image",
    label: "Foto UMKM",
    type: "image",
    required: true,
    help: "Foto wajib dilampirkan sebelum pengajuan disimpan.",
  },
  { name: "contact_phone", label: "Nomor telepon" },
  { name: "contact_whatsapp", label: "WhatsApp" },
  { name: "external_link", label: "Tautan eksternal" },
];

const umkmVillageAdminCreateFields = umkmCreateFields.filter(
  (field) => field.name !== "umkm_category_id" && field.name !== "contact_phone",
);

const umkmOwnerCreateFields: DatabaseCrudField[] = [
  { name: "name", label: "Nama UMKM", required: true },
  { name: "description", label: "Deskripsi", type: "textarea" },
  { name: "address", label: "Alamat", type: "textarea" },
  {
    name: "umkm_category_id",
    label: "Kategori UMKM",
    type: "select",
    loadOptions: () => catalogOptions("/umkm-categories"),
  },
  {
    name: "image",
    label: "Foto UMKM",
    type: "image",
    required: true,
    help: "Foto wajib dilampirkan sebelum pengajuan disimpan.",
  },
  { name: "contact_phone", label: "Nomor telepon" },
  { name: "contact_whatsapp", label: "WhatsApp" },
  { name: "external_link", label: "Tautan eksternal" },
];

const umkmEditFields: DatabaseCrudField[] = [
  { name: "name", label: "Nama UMKM", required: true },
  { name: "description", label: "Deskripsi", type: "textarea" },
  { name: "address", label: "Alamat", type: "textarea" },
  {
    name: "umkm_category_id",
    label: "Kategori UMKM",
    type: "select",
    loadOptions: () => catalogOptions("/umkm-categories"),
  },
  {
    name: "image",
    label: "Foto UMKM",
    type: "image",
    help: "Unggah foto baru jika ingin mengganti foto saat ini.",
  },
  { name: "contact_phone", label: "Nomor telepon" },
  { name: "contact_whatsapp", label: "WhatsApp" },
  { name: "external_link", label: "Tautan eksternal" },

  { name: "status", label: "Status", type: "select", options: ["draft", "published", "archived"] },
];

export const umkmCrud: DatabaseCrudConfig = {
  title: "UMKM Desa",
  description:
    "UMKM yang ditambahkan Admin Desa langsung terverifikasi dan tampil untuk umum. Pengajuan dari pemilik UMKM tetap menunggu verifikasi Admin Desa.",
  singular: "UMKM",
  columns: [
    {
      key: "image",
      label: "Foto",
      render: (row) => (
        <Photo
          src={publicImageUrl(row.image)}
          alt={`Foto ${rowValue(row, "name")}`}
          className="size-12 rounded-lg object-cover"
        />
      ),
    },
    {
      key: "name",
      label: "UMKM",
      render: (row) => (
        <div>
          <p className="font-semibold">{rowValue(row, "name")}</p>
          <p className="text-xs text-muted-foreground">{rowValue(row, "category_name")}</p>
        </div>
      ),
    },
    { key: "village_name", label: "Desa", render: (row) => rowValue(row, "village_name") },
    {
      key: "verification_status",
      label: "Verifikasi",
      render: (row) => statusLabel(row.verification_status),
    },
    { key: "status", label: "Publikasi", render: (row) => statusLabel(row.status) },
  ],
  searchText: (row) =>
    `${row.name ?? ""} ${row.village_name ?? ""} ${row.verification_status ?? ""}`,
  fields: (user, row) =>
    row
      ? umkmEditFields
      : user.role === "umkm"
        ? umkmOwnerCreateFields
        : user.role === "desa"
          ? umkmVillageAdminCreateFields
          : umkmCreateFields,
  list: (user) =>
    list(
      user.role === "umkm"
        ? "/umkms?include_unverified=1&per_page=100"
        : "/admin/umkms?include_unverified=1&per_page=100",
    ),
  create: async (values, user) => {
    const payload = {
      name: stringValue(values, "name"),
      description: stringValue(values, "description"),
      image: stringValue(values, "image"),
      address: stringValue(values, "address"),
      contact_whatsapp: stringValue(values, "contact_whatsapp") || null,
      external_link: stringValue(values, "external_link") || null,
      ...(user.role === "desa"
        ? {}
        : {
            contact_phone: stringValue(values, "contact_phone") || null,
            umkm_category_id: numberOrNull(values, "umkm_category_id"),
          }),
    };
    if (user.role === "umkm") {
      const villageId = Number(user.villageId);
      if (!Number.isInteger(villageId) || villageId <= 0) {
        throw new ApiException("Akun pemilik UMKM belum terhubung ke desa.", 422);
      }
      await mutate("/umkms", "POST", { ...payload, village_id: villageId });
    } else {
      await mutate("/admin/umkms", "POST", {
        ...payload,
        village_id: numberOrNull(values, "village_id"),
      });
    }
    notifyVillageDataChanged();
  },
  update: async (id, values) => {
    await mutate(`/umkms/${id}`, "PUT", {
      name: stringValue(values, "name"),
      description: stringValue(values, "description") || null,
      address: stringValue(values, "address") || null,
      image: stringValue(values, "image"),
      contact_phone: stringValue(values, "contact_phone") || null,
      contact_whatsapp: stringValue(values, "contact_whatsapp") || null,
      external_link: stringValue(values, "external_link") || null,
      umkm_category_id: numberOrNull(values, "umkm_category_id"),
      status: stringValue(values, "status"),
    });
    notifyVillageDataChanged();
  },
  archive: async (id) => {
    await mutate(`/umkms/${id}`, "DELETE");
    notifyVillageDataChanged();
  },
  defaults: villageDefault,
  canCreate: (user) => (user.role === "umkm" ? Boolean(user.villageId) : isContentEditor(user)),
  canEdit: isContentEditor,
  canArchive: isContentEditor,
  hasRowActions: (user) => user.role === "desa",
  rowActions: (row, user, refresh) =>
    user.role === "desa" && row.verification_status === "pending" ? (
      <UmkmReviewActions id={row.id} refresh={refresh} />
    ) : null,
};

const productCreateFields: DatabaseCrudField[] = [
  {
    name: "umkm_id",
    label: "Profil UMKM",
    type: "select",
    required: true,
    loadOptions: async () =>
      list("/umkms?include_unverified=1&per_page=100").then((rows) =>
        rows.map((row) => ({ value: row.id, label: String(row.name ?? row.id) })),
      ),
  },
  { name: "name", label: "Nama dagangan", required: true },
  { name: "description", label: "Deskripsi", type: "textarea" },
  { name: "price", label: "Harga", type: "number", min: 0, step: "any", required: true },
  { name: "unit", label: "Satuan", placeholder: "contoh: bungkus, kg, botol" },
  { name: "image", label: "Foto dagangan", type: "image", required: true },
];

const productEditFields: DatabaseCrudField[] = [
  { name: "name", label: "Nama dagangan", required: true },
  { name: "description", label: "Deskripsi", type: "textarea" },
  { name: "price", label: "Harga", type: "number", min: 0, step: "any", required: true },
  { name: "unit", label: "Satuan", placeholder: "contoh: bungkus, kg, botol" },
  {
    name: "availability_status",
    label: "Ketersediaan",
    type: "select",
    options: [
      { value: "available", label: "Tersedia" },
      { value: "out_of_stock", label: "Habis" },
    ],
  },
  {
    name: "image",
    label: "Foto dagangan",
    type: "image",
    help: "Unggah foto baru jika ingin mengganti foto saat ini.",
  },
];

export const productCrud: DatabaseCrudConfig = {
  title: "Dagangan Saya",
  description:
    "Tambahkan dan kelola dagangan pada profil UMKM milik Anda. Dagangan baru ditampilkan setelah profil UMKM disetujui.",
  singular: "Dagangan",
  columns: [
    {
      key: "image",
      label: "Foto",
      render: (row) => (
        <Photo
          src={publicImageUrl(row.image)}
          alt={`Foto ${rowValue(row, "name")}`}
          className="size-12 rounded-lg object-cover"
        />
      ),
    },
    { key: "name", label: "Dagangan", render: (row) => rowValue(row, "name") },
    { key: "umkm_name", label: "Profil UMKM", render: (row) => rowValue(row, "umkm_name") },
    {
      key: "price",
      label: "Harga",
      render: (row) =>
        row.price == null
          ? "—"
          : `Rp${Number(row.price).toLocaleString("id-ID")}${row.unit ? ` / ${String(row.unit)}` : ""}`,
    },
    {
      key: "availability_status",
      label: "Ketersediaan",
      render: (row) => statusLabel(row.availability_status),
    },
  ],
  searchText: (row) => `${row.name ?? ""} ${row.umkm_name ?? ""} ${row.availability_status ?? ""}`,
  fields: (_user, row) => (row ? productEditFields : productCreateFields),
  list: async () => {
    const businesses = await list("/umkms?include_unverified=1&per_page=100");
    const products = await Promise.all(
      businesses.map((business) =>
        list(`/umkms/${business.id}/products?include_unavailable=1&per_page=100`),
      ),
    );
    return products.flat();
  },
  create: async (values) => {
    const umkmId = numberOrNull(values, "umkm_id");
    if (!umkmId) throw new ApiException("Pilih profil UMKM sebelum menambahkan dagangan.", 422);
    await mutate(`/umkms/${umkmId}/products`, "POST", {
      name: stringValue(values, "name"),
      description: stringValue(values, "description") || null,
      price: numberOrNull(values, "price"),
      unit: stringValue(values, "unit") || null,
      image: stringValue(values, "image"),
    });
    notifyVillageDataChanged();
  },
  update: async (id, values) => {
    await mutate(`/products/${id}`, "PUT", {
      name: stringValue(values, "name"),
      description: stringValue(values, "description") || null,
      price: numberOrNull(values, "price"),
      unit: stringValue(values, "unit") || null,
      availability_status: stringValue(values, "availability_status") || "available",
      image: stringValue(values, "image"),
    });
    notifyVillageDataChanged();
  },
  archive: async (id) => {
    await mutate(`/products/${id}`, "DELETE");
    notifyVillageDataChanged();
  },
  canCreate: (user) => user.role === "umkm",
  canEdit: (user) => user.role === "umkm",
  canArchive: (user) => user.role === "umkm",
};
