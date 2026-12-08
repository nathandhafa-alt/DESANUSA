import { useEffect, useState, type FormEvent } from "react";
import { FilePlus2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/States";
import { PageHeader, Panel } from "@/components/dashboard/PageHeader";
import { FormInput, FormSelect, FormTextarea, type Option } from "@/components/forms/Fields";
import { Button } from "@/components/ui/button";
import { ApiException, apiFetch } from "@/lib/api";

interface RegionOption extends Option {
  id: string;
}

interface VillageOption {
  id: number;
  code: string;
  name: string;
}

interface RegistrationRequest {
  id: number;
  village_code: string;
  village_name: string;
  status: "pending" | "approved" | "rejected";
  review_notes: string | null;
  created_at: string;
  province_name: string;
  regency_name: string;
  district_name: string;
}

interface ListResponse<T> {
  success: boolean;
  data: T[];
}

async function loadMyRequests(): Promise<RegistrationRequest[]> {
  const response = await apiFetch<ListResponse<RegistrationRequest>>("/admin/village-registration-requests");
  if (!response.success || !Array.isArray(response.data)) {
    throw new ApiException("Riwayat pengajuan tidak dapat dimuat.", 502);
  }
  return response.data;
}

async function loadOptions<T>(path: string): Promise<T[]> {
  const response = await apiFetch<ListResponse<T>>(path);
  if (!response.success || !Array.isArray(response.data)) {
    throw new ApiException("Data wilayah tidak dapat dimuat dari server.", 502);
  }
  return response.data;
}

function optionsFrom(rows: Array<{ id: number | string; name: string }>): RegionOption[] {
  return rows.map((row) => ({
    id: String(row.id),
    value: String(row.id),
    label: row.name,
  }));
}

export function VillageRegistrationRequestPage() {
  const [provinces, setProvinces] = useState<RegionOption[]>([]);
  const [regencies, setRegencies] = useState<RegionOption[]>([]);
  const [districts, setDistricts] = useState<RegionOption[]>([]);
  const [villages, setVillages] = useState<VillageOption[]>([]);
  const [requests, setRequests] = useState<RegistrationRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [provinceId, setProvinceId] = useState("");
  const [regencyId, setRegencyId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [villageCode, setVillageCode] = useState("");
  const [villageName, setVillageName] = useState("");
  const [manualNewVillage, setManualNewVillage] = useState(false);
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [history, setHistory] = useState("");
  const [vision, setVision] = useState("");
  const [mission, setMission] = useState("");
  const [loadingRegions, setLoadingRegions] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    loadMyRequests()
      .then((rows) => {
        if (active) setRequests(rows);
      })
      .catch((error: unknown) => {
        if (active) toast.error(error instanceof Error ? error.message : "Riwayat pengajuan gagal dimuat.");
      })
      .finally(() => {
        if (active) setLoadingRequests(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    loadOptions<{ id: number; name: string }>("/provinces")
      .then((rows) => {
        if (!active) return;
        const options = optionsFrom(rows);
        setProvinces(options);
        const centralJava = options.find((option) => option.label === "Jawa Tengah");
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
    loadOptions<{ id: number; name: string }>(`/regencies?province_id=${encodeURIComponent(provinceId)}`)
      .then((rows) => {
        if (active) setRegencies(optionsFrom(rows));
      })
      .catch((error: unknown) => {
        if (active) toast.error(error instanceof Error ? error.message : "Kabupaten/kota gagal dimuat.");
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
    loadOptions<{ id: number; name: string }>(`/districts?regency_id=${encodeURIComponent(regencyId)}`)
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
        if (active) toast.error(error instanceof Error ? error.message : "Daftar desa gagal dimuat.");
      });
    return () => {
      active = false;
    };
  }, [districtId]);

  const isNewVillage = manualNewVillage;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!provinceId || !regencyId || !districtId || !villageCode || !villageName.trim()) {
      toast.error("Lengkapi provinsi, kabupaten/kota, kecamatan, kode, dan nama desa.");
      return;
    }
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (!address.trim() || !Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      toast.error("Alamat dan koordinat desa wajib diisi dengan nilai yang valid.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiFetch<{ success: boolean; message?: string }>("/admin/village-registration-requests", {
        method: "POST",
        body: JSON.stringify({
          province_id: Number(provinceId),
          regency_id: Number(regencyId),
          district_id: Number(districtId),
          village_code: villageCode,
          village_name: villageName.trim(),
          address: address.trim(),
          latitude: lat,
          longitude: lng,
          contact_phone: contactPhone.trim() || null,
          contact_email: contactEmail.trim() || null,
          history: history.trim() || null,
          vision: vision.trim() || null,
          mission: mission.trim() || null,
        }),
      });
      if (!response.success) throw new ApiException(response.message || "Pengajuan desa gagal dikirim.", 502);
      toast.success(response.message || "Pengajuan desa dikirim ke Super Admin.");
      void loadMyRequests().then(setRequests).catch((error: unknown) => {
        toast.error(error instanceof Error ? error.message : "Riwayat pengajuan gagal dimuat.");
      });
      setDistrictId("");
      setVillageCode("");
      setVillageName("");
      setManualNewVillage(false);
      setAddress("");
      setLatitude("");
      setLongitude("");
      setContactPhone("");
      setContactEmail("");
      setHistory("");
      setVision("");
      setMission("");
      setManualNewVillage(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Pengajuan desa gagal dikirim.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingRegions && provinces.length === 0) {
    return <EmptyState icon={FilePlus2} title="Memuat wilayah…" description="Mengambil data wilayah dari database." />;
  }

  return (
    <>
      <PageHeader
        title="Ajukan penambahan desa"
        description="Pilih desa yang belum memiliki akun admin atau ajukan kode desa baru. Super Admin harus menyetujui sebelum akun Anda dihubungkan."
        actions={
          <Button
            type="button"
            variant="outline"
            disabled={loadingRequests}
            onClick={() => {
              setLoadingRequests(true);
              void loadMyRequests()
                .then(setRequests)
                .catch((error: unknown) => toast.error(error instanceof Error ? error.message : "Riwayat gagal dimuat."))
                .finally(() => setLoadingRequests(false));
            }}
          >
            <RefreshCw className={loadingRequests ? "animate-spin" : ""} /> Muat ulang
          </Button>
        }
      />
      <Panel title="Data pengajuan">
        <form className="space-y-5" onSubmit={(event) => void submit(event)}>
          <div className="grid gap-4 md:grid-cols-3">
            <FormSelect
              label="Provinsi"
              required
              value={provinceId}
              options={provinces}
              onChange={(event) => {
                setProvinceId(event.target.value);
                setRegencyId("");
                setDistrictId("");
                setVillageCode("");
                setVillageName("");
                setManualNewVillage(false);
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
                setVillageCode("");
                setVillageName("");
                setManualNewVillage(false);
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
                setVillageCode("");
                setVillageName("");
                setManualNewVillage(false);
              }}
              placeholder="Pilih kecamatan"
            />
          </div>
          <FormSelect
            label="Desa/kelurahan"
            required
            disabled={!districtId}
            value={isNewVillage ? "__new__" : villageCode}
            options={[
              ...villages.map((village) => ({
                value: village.code,
                label: `${village.name} · ${village.code}`,
              })),
              { value: "__new__", label: "Desa belum ada di daftar — masukkan kode resmi" },
            ]}
            onChange={(event) => {
              const code = event.target.value;
              setManualNewVillage(code === "__new__");
              setVillageCode(code === "__new__" ? "" : code);
              const village = villages.find((item) => item.code === code);
              setVillageName(village?.name ?? "");
            }}
            placeholder="Pilih desa yang belum terhubung"
            help="Desa yang sudah memiliki akun admin tidak ditampilkan."
          />
          {isNewVillage && (
            <div className="grid gap-4 md:grid-cols-2">
              <FormInput
                label="Nama desa/kelurahan"
                required
                value={villageName}
                onChange={(event) => setVillageName(event.target.value)}
              />
              <FormInput
                label="Kode wilayah resmi"
                required
                value={villageCode}
                onChange={(event) => setVillageCode(event.target.value.trim())}
                placeholder="Contoh: 3304162008"
                help="Gunakan kode desa/kelurahan resmi Kemendagri."
              />
            </div>
          )}
          <FormTextarea
            label="Alamat kantor desa"
            required
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
          <div className="grid gap-4 md:grid-cols-2">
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
              <FormInput label="Telepon kantor" value={contactPhone} onChange={(event) => setContactPhone(event.target.value)} />
              <FormInput label="Email desa" type="email" value={contactEmail} onChange={(event) => setContactEmail(event.target.value)} />
          </div>
          <details className="rounded-xl border border-border p-4">
            <summary className="cursor-pointer text-sm font-medium">Informasi profil tambahan (opsional)</summary>
            <div className="mt-4 grid gap-4">
              <FormTextarea label="Sejarah desa" value={history} onChange={(event) => setHistory(event.target.value)} />
              <FormTextarea label="Visi" value={vision} onChange={(event) => setVision(event.target.value)} />
              <FormTextarea label="Misi" value={mission} onChange={(event) => setMission(event.target.value)} />
            </div>
          </details>
          <div className="flex flex-col gap-3 rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>Setelah disetujui, desa terhubung ke akun admin Anda dan profil dapat diterbitkan dari menu Profil Desa.</p>
            <Button type="submit" disabled={submitting || !districtId || !villageCode}>
              <FilePlus2 /> {submitting ? "Mengirim…" : "Kirim ke Super Admin"}
            </Button>
          </div>
        </form>
      </Panel>
      <Panel title="Riwayat pengajuan" className="mt-6">
        {requests.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {loadingRequests ? "Memuat riwayat…" : "Belum ada pengajuan desa."}
          </p>
        ) : (
          <div className="space-y-3">
            {requests.map((request) => (
              <article key={request.id} className="rounded-xl border border-border p-4">
                <div className="flex flex-col justify-between gap-2 sm:flex-row">
                  <div>
                    <p className="font-semibold">{request.village_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {request.district_name}, {request.regency_name} · Kode {request.village_code}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    {request.status === "pending" ? "Menunggu persetujuan" : request.status === "approved" ? "Disetujui — admin terhubung" : "Ditolak"}
                  </span>
                </div>
                {request.review_notes && (
                  <p className="mt-2 text-sm text-muted-foreground">Catatan: {request.review_notes}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </Panel>
    </>
  );
}
