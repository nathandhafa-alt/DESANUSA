import { useEffect, useState, type FormEvent } from "react";
import { Building2, MapPinned, Send } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Panel } from "@/components/dashboard/PageHeader";
import { FormInput, FormSelect, FormTextarea, type Option } from "@/components/forms/Fields";
import { Button } from "@/components/ui/button";
import { ApiException, apiFetch } from "@/lib/api";
import { parseGoogleMapsCoordinates } from "@/services/villageData";

interface RegionRow {
  id: number | string;
  name: string;
}

interface VillageOption extends RegionRow {
  code: string;
}

interface ListResponse<T> {
  success: boolean;
  data: T[];
}

interface RequestResponse {
  success: boolean;
  message?: string;
  data?: {
    id: number;
    village_name: string;
  };
}

interface RegionOption extends Option {
  id: string;
}

async function loadOptions<T>(path: string): Promise<T[]> {
  const response = await apiFetch<ListResponse<T>>(path);
  if (!response.success || !Array.isArray(response.data)) {
    throw new ApiException("Data wilayah tidak dapat dimuat dari server.", 502);
  }
  return response.data;
}

function optionsFrom(rows: RegionRow[]): RegionOption[] {
  return rows.map((row) => ({
    id: String(row.id),
    value: String(row.id),
    label: row.name,
  }));
}

function isGoogleMapsLink(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    if (["maps.app.goo.gl", "goo.gl"].includes(url.hostname)) return true;
    return (
      /(^|\.)google\.(com|co\.[a-z]{2})$/i.test(url.hostname) && url.pathname.startsWith("/maps")
    );
  } catch {
    return false;
  }
}

export function VillageJoinRequestPage() {
  const [provinces, setProvinces] = useState<RegionOption[]>([]);
  const [regencies, setRegencies] = useState<RegionOption[]>([]);
  const [districts, setDistricts] = useState<RegionOption[]>([]);
  const [villages, setVillages] = useState<VillageOption[]>([]);
  const [provinceId, setProvinceId] = useState("");
  const [regencyId, setRegencyId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [villageId, setVillageId] = useState("");
  const [newVillageMode, setNewVillageMode] = useState(false);
  const [newVillageName, setNewVillageName] = useState("");
  const [newVillageCode, setNewVillageCode] = useState("");
  const [newVillageReceipt, setNewVillageReceipt] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [requesterName, setRequesterName] = useState("");
  const [requesterPosition, setRequesterPosition] = useState("");
  const [requesterEmail, setRequesterEmail] = useState("");
  const [requesterPhone, setRequesterPhone] = useState("");
  const [address, setAddress] = useState("");
  const [mapsUrl, setMapsUrl] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [loadingRegions, setLoadingRegions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<RequestResponse["data"] | null>(null);

  useEffect(() => {
    let active = true;
    loadOptions<RegionRow>("/provinces")
      .then((rows) => {
        if (!active) return;
        const options = optionsFrom(rows);
        const centralJava = options.find((option) => option.label === "Jawa Tengah");
        setProvinces(centralJava ? [centralJava] : []);
        if (centralJava) setProvinceId(centralJava.value);
      })
      .catch((error: unknown) => {
        if (active) toast.error(error instanceof Error ? error.message : "Provinsi gagal dimuat.");
      })
      .finally(() => {
        if (active) setLoadingRegions(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!provinceId) {
      setRegencies([]);
      return;
    }
    let active = true;
    loadOptions<RegionRow>(`/regencies?province_id=${encodeURIComponent(provinceId)}`)
      .then((rows) => {
        if (active) setRegencies(optionsFrom(rows));
      })
      .catch((error: unknown) => {
        if (active)
          toast.error(error instanceof Error ? error.message : "Kabupaten/kota gagal dimuat.");
      });
    return () => {
      active = false;
    };
  }, [provinceId]);

  useEffect(() => {
    if (!regencyId) {
      setDistricts([]);
      return;
    }
    let active = true;
    loadOptions<RegionRow>(`/districts?regency_id=${encodeURIComponent(regencyId)}`)
      .then((rows) => {
        if (active) setDistricts(optionsFrom(rows));
      })
      .catch((error: unknown) => {
        if (active) toast.error(error instanceof Error ? error.message : "Kecamatan gagal dimuat.");
      });
    return () => {
      active = false;
    };
  }, [regencyId]);

  useEffect(() => {
    if (!districtId) {
      setVillages([]);
      return;
    }
    let active = true;
    loadOptions<VillageOption>(`/village-catalog?district_id=${encodeURIComponent(districtId)}`)
      .then((rows) => {
        if (active) setVillages(rows);
      })
      .catch((error: unknown) => {
        if (active)
          toast.error(error instanceof Error ? error.message : "Daftar desa gagal dimuat.");
      });
    return () => {
      active = false;
    };
  }, [districtId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (!provinceId || !regencyId || !districtId) {
      toast.error("Pilih provinsi, kabupaten/kota, dan kecamatan terlebih dahulu.");
      return;
    }
    if (newVillageMode && (!newVillageName.trim() || !newVillageCode.trim())) {
      toast.error("Lengkapi nama desa dan kode wilayah resmi.");
      return;
    }
    if (
      newVillageMode &&
      (!requesterName.trim() || !requesterEmail.trim() || !requesterPosition.trim())
    ) {
      toast.error("Lengkapi nama, jabatan, dan email perwakilan desa.");
      return;
    }
    if (!newVillageMode && !villageId) {
      toast.error("Pilih desa yang akan mengajukan akun.");
      return;
    }
    if (!isGoogleMapsLink(mapsUrl)) {
      toast.error("Masukkan tautan lokasi dari Google Maps dengan awalan https://.");
      return;
    }
    if (
      !address.trim() ||
      !Number.isFinite(lat) ||
      lat < -90 ||
      lat > 90 ||
      !Number.isFinite(lng) ||
      lng < -180 ||
      lng > 180
    ) {
      toast.error("Alamat kantor desa dan koordinat lokasi Maps wajib diisi dengan benar.");
      return;
    }

    setSubmitting(true);
    try {
      if (newVillageMode) {
        const response = await apiFetch<{ success: boolean; message?: string }>(
          "/village-registration-requests/new",
          {
            method: "POST",
            body: JSON.stringify({
              province_id: Number(provinceId),
              regency_id: Number(regencyId),
              district_id: Number(districtId),
              village_code: newVillageCode.trim(),
              village_name: newVillageName.trim(),
              requester_name: requesterName.trim(),
              requester_email: requesterEmail.trim(),
              requester_phone: requesterPhone.trim() || null,
              representative_position: requesterPosition.trim(),
              address: address.trim(),
              maps_url: mapsUrl.trim(),
              latitude: lat,
              longitude: lng,
              contact_phone: contactPhone.trim() || null,
              contact_email: contactEmail.trim() || null,
              history: null,
              vision: null,
              mission: null,
            }),
          },
        );
        if (!response.success) {
          throw new ApiException(response.message || "Pengajuan desa baru gagal dikirim.", 502);
        }
        setNewVillageReceipt(response.message || `Pengajuan ${newVillageName.trim()} terkirim.`);
        toast.success(response.message || "Pengajuan desa baru dikirim ke Super Admin.");
        setNewVillageMode(false);
        setNewVillageName("");
        setNewVillageCode("");
        setContactPhone("");
        setContactEmail("");
        setAddress("");
        setMapsUrl("");
        setLatitude("");
        setLongitude("");
        return;
      }

      const response = await apiFetch<RequestResponse>("/village-registration-requests", {
        method: "POST",
        body: JSON.stringify({
          village_id: Number(villageId),
          requester_name: requesterName.trim(),
          requester_email: requesterEmail.trim(),
          requester_phone: requesterPhone.trim() || null,
          representative_position: requesterPosition.trim(),
          address: address.trim(),
          maps_url: mapsUrl.trim(),
          latitude: lat,
          longitude: lng,
        }),
      });
      if (!response.success || !response.data) {
        throw new ApiException(response.message || "Pengajuan desa gagal dikirim.", 502);
      }
      setReceipt(response.data);
      toast.success(response.message || "Pengajuan berhasil dikirim ke Super Admin.");
      setVillageId("");
      setRequesterName("");
      setRequesterPosition("");
      setRequesterEmail("");
      setRequesterPhone("");
      setAddress("");
      setMapsUrl("");
      setLatitude("");
      setLongitude("");
      setNewVillageReceipt("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Pengajuan desa gagal dikirim.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Ajukan akun desa"
        description="Pilih desa yang sudah terdaftar atau ajukan desa baru untuk diperiksa Super Admin."
      />
      {newVillageReceipt && (
        <Panel title="Pengajuan desa baru terkirim" className="mb-6">
          <p role="status" className="text-sm">
            {newVillageReceipt} Super Admin akan memeriksa pengajuan sebelum desa ditambahkan.
          </p>
        </Panel>
      )}
      {receipt && (
        <Panel title="Pengajuan berhasil dikirim" className="mb-6">
          <div role="status" className="space-y-2 text-sm">
            <p>
              Pengajuan <strong>#{receipt.id}</strong> untuk <strong>{receipt.village_name}</strong>{" "}
              sudah masuk ke antrean Super Admin.
            </p>
            <p className="text-muted-foreground">
              Simpan nomor pengajuan ini. Super Admin akan memverifikasi data dan menghubungi email
              atau nomor telepon yang Anda cantumkan.
            </p>
          </div>
        </Panel>
      )}
      <Panel
        title="Data pengajuan"
        description="Semua kolom bertanda * wajib diisi. Akun belum dibuat sampai pengajuan disetujui."
      >
        <form className="space-y-5" onSubmit={(event) => void submit(event)}>
          <div className="grid gap-4 md:grid-cols-3">
            <FormSelect
              label="Provinsi"
              required
              disabled={loadingRegions}
              value={provinceId}
              options={provinces}
              onChange={(event) => {
                setProvinceId(event.target.value);
                setRegencyId("");
                setDistrictId("");
                setVillageId("");
                setNewVillageMode(false);
                setNewVillageName("");
                setNewVillageCode("");
                setContactPhone("");
                setContactEmail("");
              }}
              placeholder="Pilih provinsi"
            />
            <FormSelect
              label="Kabupaten/Kota"
              required
              disabled={!provinceId}
              value={regencyId}
              options={regencies}
              onChange={(event) => {
                setRegencyId(event.target.value);
                setDistrictId("");
                setVillageId("");
                setNewVillageMode(false);
                setNewVillageName("");
                setNewVillageCode("");
                setContactPhone("");
                setContactEmail("");
              }}
              placeholder="Pilih kabupaten/kota"
            />
            <FormSelect
              label="Kecamatan"
              required
              disabled={!regencyId}
              value={districtId}
              options={districts}
              onChange={(event) => {
                setDistrictId(event.target.value);
                setVillageId("");
                setNewVillageMode(false);
                setNewVillageName("");
                setNewVillageCode("");
                setContactPhone("");
                setContactEmail("");
              }}
              placeholder="Pilih kecamatan"
            />
          </div>
          <div id="new-village-request">
            {newVillageMode ? (
              <section className="space-y-4 rounded-xl border border-primary/20 bg-primary/5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-foreground">Ajukan desa baru</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Data akan ditinjau Super Admin sebelum desa ditambahkan.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    aria-expanded="true"
                    aria-controls="new-village-request"
                    onClick={() => setNewVillageMode(false)}
                  >
                    Pilih desa terdaftar
                  </Button>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <FormInput
                    label="Nama desa/kelurahan"
                    required
                    value={newVillageName}
                    onChange={(event) => setNewVillageName(event.target.value)}
                    autoComplete="address-level2"
                  />
                  <FormInput
                    label="Kode wilayah resmi"
                    required
                    value={newVillageCode}
                    onChange={(event) => setNewVillageCode(event.target.value.trim())}
                    placeholder="Contoh: 3304162008"
                    help="Gunakan kode desa/kelurahan resmi."
                  />
                  <FormInput
                    label="Telepon kantor desa"
                    type="tel"
                    value={contactPhone}
                    onChange={(event) => setContactPhone(event.target.value)}
                  />
                  <FormInput
                    label="Email desa"
                    type="email"
                    value={contactEmail}
                    onChange={(event) => setContactEmail(event.target.value)}
                  />
                  <FormInput
                    label="Nama perwakilan desa"
                    required
                    value={requesterName}
                    onChange={(event) => setRequesterName(event.target.value)}
                    autoComplete="name"
                  />
                  <FormInput
                    label="Jabatan perwakilan"
                    required
                    placeholder="Contoh: Kepala Desa atau Sekretaris Desa"
                    value={requesterPosition}
                    onChange={(event) => setRequesterPosition(event.target.value)}
                  />
                  <FormInput
                    label="Email untuk akun admin desa"
                    type="email"
                    required
                    value={requesterEmail}
                    onChange={(event) => setRequesterEmail(event.target.value)}
                    autoComplete="email"
                    help="Email ini akan menjadi nama pengguna jika pengajuan disetujui."
                  />
                  <FormInput
                    label="Nomor telepon/WhatsApp perwakilan"
                    type="tel"
                    value={requesterPhone}
                    onChange={(event) => setRequesterPhone(event.target.value)}
                    autoComplete="tel"
                  />
                </div>
              </section>
            ) : (
              <>
                {districtId && villages.length > 0 ? (
                  <FormSelect
                    label="Desa"
                    required
                    value={villageId}
                    options={villages.map((village) => ({
                      value: String(village.id),
                      label: `${village.name} · ${village.code}`,
                    }))}
                    onChange={(event) => setVillageId(event.target.value)}
                    placeholder="Pilih desa yang belum memiliki akun"
                    help="Desa yang sudah memiliki akun atau sedang diajukan tidak muncul di daftar."
                  />
                ) : districtId ? (
                  <div className="space-y-3 rounded-xl border border-border bg-muted/40 p-4">
                    <p className="text-sm text-muted-foreground">
                      Belum ada desa yang dapat dipilih di kecamatan ini. Ajukan desa baru untuk
                      ditinjau Super Admin.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full sm:w-auto"
                      aria-expanded="false"
                      aria-controls="new-village-request"
                      onClick={() => {
                        setNewVillageReceipt("");
                        setNewVillageMode(true);
                      }}
                    >
                      <Building2 /> Desa Baru
                    </Button>
                  </div>
                ) : (
                  <FormSelect
                    label="Desa"
                    required
                    disabled
                    value=""
                    options={[]}
                    onChange={() => undefined}
                    placeholder="Pilih kecamatan dahulu"
                  />
                )}
                {districtId && villages.length > 0 && (
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-sm text-muted-foreground">Desa belum ada di daftar?</p>
                    <Button
                      type="button"
                      variant="outline"
                      aria-expanded="false"
                      aria-controls="new-village-request"
                      onClick={() => {
                        setNewVillageReceipt("");
                        setNewVillageMode(true);
                      }}
                    >
                      <Building2 /> Desa Baru
                    </Button>
                  </div>
                )}
                <div className="grid gap-4 md:grid-cols-2">
                  <FormInput
                    label="Nama perwakilan desa"
                    required
                    value={requesterName}
                    onChange={(event) => setRequesterName(event.target.value)}
                    autoComplete="name"
                  />
                  <FormInput
                    label="Jabatan"
                    required
                    placeholder="Contoh: Kepala Desa atau Sekretaris Desa"
                    value={requesterPosition}
                    onChange={(event) => setRequesterPosition(event.target.value)}
                  />
                  <FormInput
                    label="Email untuk akun admin desa"
                    type="email"
                    required
                    value={requesterEmail}
                    onChange={(event) => setRequesterEmail(event.target.value)}
                    autoComplete="email"
                    help="Email ini akan menjadi nama pengguna jika pengajuan disetujui."
                  />
                  <FormInput
                    label="Nomor telepon/WhatsApp"
                    type="tel"
                    value={requesterPhone}
                    onChange={(event) => setRequesterPhone(event.target.value)}
                    autoComplete="tel"
                  />
                </div>
              </>
            )}
          </div>
          <FormTextarea
            label="Alamat kantor desa"
            required
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            help="Untuk desa terpencil, tuliskan patokan yang mudah dikenali."
          />
          <div className="grid gap-4 md:grid-cols-2">
            <FormInput
              label="Tautan lokasi Google Maps"
              type="url"
              required
              value={mapsUrl}
              onChange={(event) => {
                const url = event.target.value;
                setMapsUrl(url);
                const coordinates = parseGoogleMapsCoordinates(url);
                if (coordinates) {
                  setLatitude(String(coordinates.latitude));
                  setLongitude(String(coordinates.longitude));
                }
              }}
              placeholder="https://maps.google.com/..."
              help="Tempel tautan pin kantor desa. Jika belum ada pin, jatuhkan pin di Google Maps lalu salin tautannya; koordinat juga bisa diisi manual."
            />
            <div className="flex items-end">
              {isGoogleMapsLink(mapsUrl) && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                >
                  <MapPinned className="size-4" /> Buka pin lokasi
                </a>
              )}
            </div>
            <FormInput
              label="Latitude"
              type="number"
              min={-90}
              max={90}
              step="any"
              required
              value={latitude}
              onChange={(event) => setLatitude(event.target.value)}
              placeholder="-7.1234567"
            />
            <FormInput
              label="Longitude"
              type="number"
              min={-180}
              max={180}
              step="any"
              required
              value={longitude}
              onChange={(event) => setLongitude(event.target.value)}
              placeholder="110.1234567"
            />
          </div>
          <div className="flex flex-col gap-3 rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>
              Super Admin memeriksa pengajuan terlebih dahulu. Jika disetujui, akun admin dibuat dan
              perwakilan menerima kata sandi sementara untuk diganti saat pertama kali masuk.
            </p>
            <Button type="submit" disabled={submitting}>
              <Send />
              {submitting
                ? "Mengirim…"
                : newVillageMode
                  ? "Kirim pengajuan desa baru"
                  : "Kirim pengajuan"}
            </Button>
          </div>
        </form>
      </Panel>
      <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
        <Building2 className="mt-0.5 size-4 shrink-0" />
        Jika desa sulit mengakses internet, perwakilan dapat meminta bantuan petugas kecamatan atau
        kabupaten untuk mengisi pengajuan dan menentukan pin lokasi.
      </p>
    </>
  );
}
