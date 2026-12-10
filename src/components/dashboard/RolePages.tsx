import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bell, Building2, FileText, Handshake, LayoutDashboard, Map, RefreshCw, Store, TrendingUp, Users } from "lucide-react";
import { BarChartCard, PieChartCard, countBy } from "@/components/dashboard/Charts";
import { PageHeader, Panel } from "@/components/dashboard/PageHeader";
import { DataTable } from "@/components/common/DataTable";
import { EmptyState } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { FormInput, FormSelect, FormTextarea } from "@/components/forms/Fields";
import { useAuth } from "@/hooks/use-auth";
import { useDb } from "@/services/store";
import { authService, mapAuthUser } from "@/services/desanusaService";
import { submitReport } from "@/services/workflows";
import { ROLE_LABEL } from "@/utils/roles";
import { toast } from "sonner";

export function RoleOverview() {
  const s=useDb(); const {user}=useAuth();
  const villages=user?.role==="kecamatan"?s.villages.filter((v)=>v.district===user.district):user?.role==="kabupaten"?s.villages.filter((v)=>v.regency===user.regency):s.villages;
  const tourism=s.tourism.filter((x)=>villages.some((v)=>v.id===x.villageId));
  const umkm=s.umkm.filter((x)=>villages.some((v)=>v.id===x.villageId));
  const opportunities=s.opportunities.filter((x)=>villages.some((v)=>v.id===x.villageId));
  const stats=[{label:"Desa",value:villages.length,icon:Map},{label:"Wisata",value:tourism.length,icon:TrendingUp},{label:"UMKM",value:umkm.length,icon:Store},{label:"Peluang",value:opportunities.length,icon:Handshake}];
  return <><PageHeader title="Ringkasan aktivitas" description="Data operasional terkini DESANUSA."/><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map((st)=><Panel key={st.label}><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">{st.label}</p><p className="mt-1 text-3xl font-bold text-primary">{st.value}</p></div><st.icon className="size-8 text-primary/60"/></div></Panel>)}</div><div className="mt-6 grid gap-6 lg:grid-cols-2"><BarChartCard title="Potensi wilayah" description="Jumlah usaha dan destinasi" data={[{bulan:"Desa",desa:villages.length},{bulan:"Wisata",wisata:tourism.length},{bulan:"UMKM",umkm:umkm.length}]} xKey="bulan" series={[{key:"desa",label:"Desa"},{key:"wisata",label:"Wisata"},{key:"umkm",label:"UMKM"}]}/><PieChartCard title="Komposisi wisata" data={countBy(tourism,(x)=>x.category)}/></div></>;
}

export function ActivityList({ kind, title, description }: { kind:"villages"|"tourism"|"umkm"|"opportunities"|"proposals"|"reports"|"news"|"events"|"projects"|"users"; title:string; description:string }) {
  const s=useDb(); const {user}=useAuth();
  let rows:any[]=s[kind] ?? [];
  if(kind==="villages"&&user?.role==="kecamatan") rows=rows.filter((v:any)=>v.district===user.district);
  if(kind==="villages"&&user?.role==="kabupaten") rows=rows.filter((v:any)=>v.regency===user.regency);
  if(["tourism","umkm","opportunities","news","reports","projects","proposals"].includes(kind)&&user?.villageId) rows=rows.filter((r:any)=>r.villageId===user.villageId||r.umkmId);
  if(kind==="proposals"&&user?.role==="mitra") rows=rows.filter((r:any)=>r.partnerId===user.id);
  if(kind==="reports"&&user?.role==="masyarakat") rows=rows.filter((r:any)=>r.userId===user.id);
  const columns=[
    {key:"name",label:title,render:(r:any)=><div><p className="font-semibold">{r.name??r.title??r.label??r.email??r.id}</p><p className="text-xs text-muted-foreground">{r.category??r.status??r.role??r.description?.slice(0,45)??""}</p></div>},
    {key:"meta",label:"Informasi",render:(r:any)=><span>{r.regency??r.owner??r.partnerName??r.userName??r.location??r.stage??r.whatsapp??r.phone??"-"}</span>},
  ];
  return <><PageHeader title={title} description={description}/><DataTable rows={rows} columns={columns} searchText={(r:any)=>`${r.name??""} ${r.title??""} ${r.category??""} ${r.status??""}`} searchPlaceholder={`Cari ${title.toLowerCase()}…`} pageSize={8}/></>;
}

export function ReportForm() {
  const {user}=useAuth(); const s=useDb(); const [type,setType]=useState<"Pengaduan"|"Aspirasi">("Pengaduan"); const [title,setTitle]=useState(""); const [category,setCategory]=useState(""); const [description,setDescription]=useState(""); const [location,setLocation]=useState("");
  if(!user)return null;
  return <><PageHeader title="Kirim laporan" description="Laporkan masalah atau sampaikan aspirasi untuk desa Anda."/><Panel><form className="grid gap-4 sm:grid-cols-2" onSubmit={(e)=>{e.preventDefault();submitReport(user,{type,title,category,description,location});toast.success("Laporan berhasil dikirim");setTitle("");setCategory("");setDescription("");setLocation("");}}><FormSelect label="Jenis" value={type} onChange={(e)=>setType(e.target.value as "Pengaduan"|"Aspirasi")} options={[{value:"Pengaduan",label:"Pengaduan"},{value:"Aspirasi",label:"Aspirasi"}]}/><FormInput label="Kategori" value={category} onChange={(e)=>setCategory(e.target.value)} required placeholder="Infrastruktur, pelayanan, lingkungan…"/><FormInput label="Judul" wrapClassName="sm:col-span-2" value={title} onChange={(e)=>setTitle(e.target.value)} required/><FormTextarea label="Uraian" wrapClassName="sm:col-span-2" value={description} onChange={(e)=>setDescription(e.target.value)} required/><FormInput label="Lokasi" wrapClassName="sm:col-span-2" value={location} onChange={(e)=>setLocation(e.target.value)} required/><div className="sm:col-span-2"><Button type="submit">Kirim laporan</Button></div></form></Panel></>;
}

export function ProfileShortcut() {
  const { user, loginWithUser } = useAuth();
  const [profile, setProfile] = useState<ReturnType<typeof mapAuthUser> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const currentUser = mapAuthUser(await authService.me());
      loginWithUser(currentUser);
      setProfile(currentUser);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Profil tidak dapat dimuat dari API.");
    } finally {
      setLoading(false);
    }
  }, [loginWithUser]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  return (
    <>
      <PageHeader
        title="Profil akun"
        description="Data profil dimuat langsung dari database melalui API."
        actions={
          <Button variant="outline" onClick={() => void loadProfile()} disabled={loading}>
            <RefreshCw className={loading ? "animate-spin" : ""} /> Muat ulang
          </Button>
        }
      />
      {error ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          Gagal memuat profil dari API: {error}
        </p>
      ) : loading ? (
        <EmptyState title="Memuat profil…" description="Mengambil data akun terbaru dari server." />
      ) : profile ? (
        <Panel title="Data akun" description="Terhubung ke API DESANUSA.">
          <dl className="grid gap-5 sm:grid-cols-2">
            <div><dt className="text-xs text-muted-foreground">ID akun</dt><dd className="mt-1 font-semibold">{profile.id}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Nama</dt><dd className="mt-1 font-semibold">{profile.name}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Email</dt><dd className="mt-1 font-semibold">{profile.email}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Telepon</dt><dd className="mt-1 font-semibold">{profile.phone || "—"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Peran</dt><dd className="mt-1 font-semibold">{ROLE_LABEL[profile.role]}</dd></div>
            <div><dt className="text-xs text-muted-foreground">ID desa</dt><dd className="mt-1 font-semibold">{profile.villageId ?? "—"}</dd></div>
          </dl>
        </Panel>
      ) : !user ? (
        <EmptyState title="Sesi tidak ditemukan" description="Silakan masuk kembali untuk memuat profil dari API." />
      ) : null}
    </>
  );
}
