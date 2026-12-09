import type {
  AuditLog, Category, GalleryItem, Meeting, Message, Notification, Project, Proposal, Region,
  Report, RolePermission, Settings, Staff, User,
} from "@/types";
import { imageLabels } from "./images";
import { villages } from "./villages";

export const DEMO_PASSWORD = "demo123";

const usr = (id: string, name: string, email: string, role: User["role"], extra: Partial<User> = {}): User => ({
  id, name, email, role, password: DEMO_PASSWORD, phone: "0812-3456-7890", active: true, ...extra,
});

export const users: User[] = [
  usr("usr-warga", "Sri Wahyuni", "warga@desanusa.id", "masyarakat", { villageId: "kemuning", bio: "Warga Dukuh Tanen, anggota PKK." }),
  usr("usr-umkm", "Bambang Sutrisno", "umkm@desanusa.id", "umkm", { villageId: "kemuning", org: "Teh Kemuning Asri" }),
  usr("usr-mitra", "Andini Prameswari", "mitra@desanusa.id", "mitra", { org: "PT Nusa Hijau Lestari", bio: "Perusahaan agribisnis dan pariwisata berkelanjutan berbasis di Semarang." }),
  usr("usr-mitra2", "Reza Mahendra", "mitra2@desanusa.id", "mitra", { org: "CV Arunika Wisata", bio: "Operator wisata alam dan glamping." }),
  usr("usr-desa", "Suharno, S.E.", "desa@desanusa.id", "desa", { villageId: "kemuning", org: "Pemerintah Desa Kemuning" }),
  usr("usr-kec", "Retno Kusumawati", "kecamatan@desanusa.id", "kecamatan", { district: "Borobudur", regency: "Magelang", org: "Kecamatan Borobudur" }),
  usr("usr-kab", "Hendra Wijaya", "kabupaten@desanusa.id", "kabupaten", { regency: "Magelang", org: "Pemkab Magelang" }),
  usr("usr-prov", "Dr. Lestari Handayani", "provinsi@desanusa.id", "provinsi", { org: "Dispermadesdukcapil Prov. Jawa Tengah" }),
  usr("usr-super", "Admin DESANUSA", "super@desanusa.id", "super", { org: "Tim Platform DESANUSA" }),
  usr("usr-warga2", "Joko Santoso", "joko@desanusa.id", "masyarakat", { villageId: "kemuning" }),
];

const prop = (id: string, opportunityId: string, villageId: string, partnerId: string, title: string, budget: string, status: Proposal["status"], createdAt: string, history: Proposal["history"]): Proposal => {
  const u = users.find((x) => x.id === partnerId)!;
  return {
    id, opportunityId, villageId, partnerId, title, budget, status, createdAt, history,
    partnerName: u.name, org: u.org ?? "",
    summary: "Kami mengusulkan kerja sama pengembangan bersama BUMDes dengan skema bagi hasil, pendampingan manajemen, serta pelibatan tenaga kerja lokal sejak tahap perencanaan.",
    duration: "24 bulan",
    attachments: ["Proposal Kerja Sama.pdf", "Profil Perusahaan.pdf"],
  };
};

export const proposals: Proposal[] = [
  prop("pr1", "o1", "kemuning", "usr-mitra", "Kemitraan Rumah Produksi Teh Artisan", "Rp800 juta", "Diskusi", "2026-11-03T09:12:00", [
    { status: "Diajukan", date: "2026-11-03T09:12:00", note: "Proposal dikirim melalui DESANUSA." },
    { status: "Ditinjau", date: "2026-11-05T10:00:00", note: "Dokumen diperiksa oleh pemerintah desa." },
    { status: "Diskusi", date: "2026-11-09T14:30:00", note: "Desa membuka ruang diskusi dengan mitra." },
  ]),
  prop("pr2", "o2", "kemuning", "usr-mitra2", "Glamping Ramah Lingkungan Kebun Teh", "Rp1,1 miliar", "Ditinjau", "2026-11-12T13:40:00", [
    { status: "Diajukan", date: "2026-11-12T13:40:00", note: "Proposal dikirim melalui DESANUSA." },
    { status: "Ditinjau", date: "2026-11-14T09:00:00", note: "Menunggu hasil telaah perangkat desa." },
  ]),
  prop("pr3", "o7", "samiran", "usr-mitra", "Investasi Unit Pasteurisasi Susu", "Rp900 juta", "Diajukan", "2026-11-20T08:25:00", [
    { status: "Diajukan", date: "2026-11-20T08:25:00", note: "Proposal dikirim melalui DESANUSA." },
  ]),
  prop("pr4", "o3", "kemuning", "usr-mitra", "Hibah Gudang Pendingin Hortikultura", "Rp400 juta", "Disetujui", "2026-08-11T10:00:00", [
    { status: "Diajukan", date: "2026-08-11T10:00:00", note: "Proposal dikirim melalui DESANUSA." },
    { status: "Diskusi", date: "2026-08-20T10:00:00", note: "Pembahasan teknis bersama kelompok tani." },
    { status: "Disetujui", date: "2026-09-02T15:00:00", note: "Disepakati dalam musyawarah desa." },
  ]),
];

const msg = (id: string, proposalId: string, senderId: string, text: string, createdAt: string, attachment?: string): Message => {
  const base = { id, proposalId, senderId, text, createdAt, senderName: users.find((x) => x.id === senderId)!.name };
  return attachment ? { ...base, attachment } : base;
};

export const messages: Message[] = [
  msg("m1", "pr1", "usr-desa", "Selamat siang Bu Andini, terima kasih atas proposalnya. Kami sudah mempelajari dokumen yang dikirim.", "2026-11-09T14:32:00"),
  msg("m2", "pr1", "usr-mitra", "Selamat siang Pak Suharno. Terima kasih. Apakah lahan untuk rumah produksi sudah ditetapkan?", "2026-11-09T14:41:00"),
  msg("m3", "pr1", "usr-desa", "Sudah, lahan kas desa 600 m² di Dukuh Badan. Kami lampirkan peta lokasinya.", "2026-11-09T15:02:00", "Peta Lahan Kas Desa.pdf"),
  msg("m4", "pr1", "usr-mitra", "Baik, kami usulkan kunjungan lapangan minggu depan untuk melihat lokasi dan bertemu kelompok tani.", "2026-11-10T09:15:00"),
  msg("m5", "pr2", "usr-mitra2", "Selamat pagi, kami siap mempresentasikan konsep glamping kapan pun desa berkenan.", "2026-11-13T08:10:00"),
  msg("m6", "pr4", "usr-desa", "Pembangunan fondasi gudang sudah selesai, laporan foto kami unggah di menu proyek.", "2026-11-15T16:20:00"),
  msg("m7", "pr4", "usr-mitra", "Terima kasih Pak. Unit pendingin dijadwalkan tiba awal Desember.", "2026-11-15T17:05:00"),
];

export const meetings: Meeting[] = [
  { id: "mt1", proposalId: "pr1", title: "Kunjungan lapangan lahan rumah produksi", date: "2026-12-02", time: "09.30", place: "Balai Desa Kemuning", note: "Dilanjutkan pertemuan dengan Kelompok Tani Sumber Rejeki.", status: "Dikonfirmasi", createdBy: "usr-mitra" },
  { id: "mt2", proposalId: "pr1", title: "Pembahasan skema bagi hasil", date: "2026-12-10", time: "13.00", place: "Daring (Google Meet)", note: "Draf nota kesepahaman dibagikan sebelum rapat.", status: "Diusulkan", createdBy: "usr-desa" },
  { id: "mt3", proposalId: "pr4", title: "Monitoring pemasangan unit pendingin", date: "2026-12-05", time: "10.00", place: "Lokasi gudang, Dukuh Tanen", note: "", status: "Dikonfirmasi", createdBy: "usr-desa" },
  { id: "mt4", proposalId: "pr2", title: "Presentasi konsep glamping", date: "2026-11-28", time: "10.00", place: "Balai Desa Kemuning", note: "", status: "Diusulkan", createdBy: "usr-mitra2" },
];

export const projects: Project[] = [
  {
    id: "pj1", proposalId: "pr4", villageId: "kemuning", partnerId: "usr-mitra",
    name: "Gudang Pendingin Hortikultura Kemuning", stage: "Konstruksi", progress: 55,
    startDate: "2026-09-15", endDate: "2027-01-31",
    milestones: [
      { title: "Penandatanganan kesepakatan", done: true },
      { title: "Penyiapan lahan & fondasi", done: true },
      { title: "Pembangunan gudang", done: false },
      { title: "Instalasi unit pendingin", done: false },
      { title: "Pelatihan pengelola & serah terima", done: false },
    ],
    updates: [
      { date: "2026-11-15", text: "Fondasi dan struktur baja selesai 100%." },
      { date: "2026-10-20", text: "Pembersihan lahan dan pengukuran ulang selesai." },
      { date: "2026-09-15", text: "Proyek resmi dimulai setelah musyawarah desa." },
    ],
  },
];

const rep = (id: string, userId: string, type: Report["type"], title: string, category: string, location: string, status: Report["status"], createdAt: string, description: string, response = ""): Report => {
  const history = [{ status: "Diterima", date: createdAt, note: "Laporan diterima sistem dan diteruskan ke perangkat desa." }];
  if (status !== "Diterima") history.push({ status: "Diproses", date: createdAt.slice(0, 8) + String(Number(createdAt.slice(8, 10)) + 2).padStart(2, "0") + "T09:00:00", note: "Ditindaklanjuti oleh Kasi Kesejahteraan." });
  if (status === "Selesai") history.push({ status: "Selesai", date: createdAt.slice(0, 8) + String(Number(createdAt.slice(8, 10)) + 6).padStart(2, "0") + "T15:00:00", note: response });
  return { id, userId, type, title, category, location, status, createdAt, description, response, history, villageId: "kemuning", userName: users.find((x) => x.id === userId)!.name };
};

export const reports: Report[] = [
  rep("r1", "usr-warga", "Pengaduan", "Lampu jalan padam di Dukuh Tanen", "Infrastruktur", "Jl. Dukuh Tanen RT 03", "Diproses", "2026-11-14T19:20:00", "Tiga titik lampu penerangan jalan padam sejak seminggu terakhir sehingga jalan menuju kebun gelap pada malam hari."),
  rep("r2", "usr-warga", "Aspirasi", "Usulan kelas bahasa Inggris untuk pemandu wisata", "Pendidikan", "Balai Desa", "Selesai", "2026-10-02T10:05:00", "Mohon desa memfasilitasi kelas bahasa Inggris dasar bagi pemuda yang menjadi pemandu wisata.", "Kelas dimulai 12 Oktober bekerja sama dengan relawan pengajar."),
  rep("r3", "usr-warga", "Pengaduan", "Tumpukan sampah di area parkir Jumog", "Lingkungan", "Parkir Air Terjun Jumog", "Diterima", "2026-11-21T07:45:00", "Sampah pengunjung akhir pekan belum terangkut dan mulai berbau."),
  rep("r4", "usr-warga2", "Pengaduan", "Saluran irigasi tersumbat longsoran", "Infrastruktur", "Dukuh Badan", "Diproses", "2026-11-17T06:30:00", "Longsoran kecil menutup saluran irigasi tersier sehingga air tidak sampai ke lahan sayur."),
  rep("r5", "usr-warga2", "Aspirasi", "Penambahan tempat sampah terpilah di jalur tea walk", "Lingkungan", "Jalur Tea Walk", "Diterima", "2026-11-19T12:00:00", "Usul penambahan tempat sampah terpilah setiap 300 meter."),
];

export const staff: Staff[] = [
  { id: "s1", villageId: "kemuning", name: "Dwi Astuti, S.Sos.", position: "Sekretaris Desa", phone: "0813-2000-1001", status: "Aktif" },
  { id: "s2", villageId: "kemuning", name: "Agus Prasetyo", position: "Kaur Keuangan", phone: "0813-2000-1002", status: "Aktif" },
  { id: "s3", villageId: "kemuning", name: "Wahyu Hidayat", position: "Kasi Pemerintahan", phone: "0813-2000-1003", status: "Aktif" },
  { id: "s4", villageId: "kemuning", name: "Siti Nurjanah", position: "Kasi Kesejahteraan", phone: "0813-2000-1004", status: "Cuti" },
  { id: "s5", villageId: "kemuning", name: "Rina Marlina", position: "Operator Sistem Informasi Desa", phone: "0813-2000-1005", status: "Aktif" },
];

export const gallery: GalleryItem[] = villages.flatMap((v) =>
  v.gallery.map((image, i) => ({ id: `g-${v.id}-${i}`, villageId: v.id, image, title: imageLabels[image] ?? "Foto desa" })),
);

const nt = (id: string, userId: string, title: string, text: string, date: string, link?: string, read = false): Notification =>
  link ? { id, userId, title, text, date, read, link } : { id, userId, title, text, date, read };

export const notifications: Notification[] = [
  nt("nf1", "usr-warga", "Laporan diproses", "Laporan 'Lampu jalan padam di Dukuh Tanen' sedang ditindaklanjuti.", "2026-11-16T09:00:00", "/dashboard/laporan/r1"),
  nt("nf2", "usr-warga", "Aspirasi selesai", "Usulan kelas bahasa Inggris telah direalisasikan.", "2026-10-08T15:00:00", "/dashboard/laporan/r2", true),
  nt("nf3", "usr-umkm", "Stok menipis", "Stok Paket Hampers Teh tersisa 25 unit.", "2026-11-20T08:00:00", "/dashboard/produk"),
  nt("nf4", "usr-umkm", "Undangan pelatihan", "Pelatihan pemasaran digital UMKM, 3 Desember di Balai Desa.", "2026-11-18T10:00:00"),
  nt("nf5", "usr-mitra", "Pesan baru dari Desa Kemuning", "Suharno membalas diskusi proposal Rumah Produksi Teh.", "2026-11-09T15:02:00", "/dashboard/komunikasi"),
  nt("nf6", "usr-mitra", "Pertemuan dikonfirmasi", "Kunjungan lapangan 2 Desember telah dikonfirmasi desa.", "2026-11-11T09:00:00", "/dashboard/pertemuan"),
  nt("nf7", "usr-mitra2", "Proposal ditinjau", "Proposal Glamping Kebun Teh sedang ditinjau pemerintah desa.", "2026-11-14T09:00:00", "/dashboard/pengajuan"),
  nt("nf8", "usr-desa", "Proposal baru masuk", "CV Arunika Wisata mengajukan proposal Glamping Kebun Teh.", "2026-11-12T13:40:00", "/dashboard/proposal"),
  nt("nf9", "usr-desa", "Laporan warga baru", "Tumpukan sampah di area parkir Jumog.", "2026-11-21T07:45:00", "/dashboard/laporan-warga"),
  nt("nf10", "usr-kec", "Rekap bulanan tersedia", "Rekap data desa Kecamatan Borobudur bulan Oktober siap diunduh.", "2026-11-01T08:00:00", "/dashboard/laporan"),
  nt("nf11", "usr-kab", "Peluang baru di Candirejo", "Platform Reservasi Desa Wisata dibuka untuk mitra.", "2026-11-05T08:00:00", "/dashboard/investasi"),
  nt("nf12", "usr-prov", "Proposal baru di Samiran", "PT Nusa Hijau Lestari mengajukan Unit Pasteurisasi Susu.", "2026-11-20T08:25:00", "/dashboard/investasi"),
  nt("nf13", "usr-super", "Pengguna baru terdaftar", "Joko Santoso mendaftar sebagai Masyarakat.", "2026-11-17T06:00:00", "/dashboard/pengguna"),
];

export const auditLogs: AuditLog[] = [
  { id: "al1", date: "2026-11-21T07:45:00", userName: "Sri Wahyuni", role: "Masyarakat", action: "Membuat", target: "Laporan: Tumpukan sampah di area parkir Jumog" },
  { id: "al2", date: "2026-11-20T08:25:00", userName: "Andini Prameswari", role: "Investor / Mitra", action: "Membuat", target: "Proposal: Investasi Unit Pasteurisasi Susu" },
  { id: "al3", date: "2026-11-18T11:00:00", userName: "Suharno, S.E.", role: "Perangkat Desa", action: "Mengubah", target: "Berita: Panen Raya Teh Kemuning" },
  { id: "al4", date: "2026-11-17T06:00:00", userName: "Admin DESANUSA", role: "Super Admin", action: "Membuat", target: "Pengguna: Joko Santoso" },
  { id: "al5", date: "2026-11-15T09:30:00", userName: "Admin DESANUSA", role: "Super Admin", action: "Mengubah", target: "Pengaturan platform" },
];

const cat = (group: string, names: string[]): Category[] =>
  names.map((name, i) => ({ id: `c-${group.toLowerCase()}-${i}`, group, name, description: `Kategori ${name.toLowerCase()} pada modul ${group.toLowerCase()}.` }));

export const categories: Category[] = [
  ...cat("Wisata", ["Alam", "Budaya", "Edukasi", "Kuliner", "Bahari"]),
  ...cat("UMKM", ["Kuliner", "Minuman", "Makanan Olahan", "Kerajinan", "Pertanian"]),
  ...cat("Potensi", ["Pertanian", "Perkebunan", "Perikanan", "Peternakan", "Sumber Daya Alam", "Budaya dan Tradisi", "Sumber Daya Manusia", "Ekonomi Lokal"]),
  ...cat("Investasi", ["Agroindustri", "Pariwisata", "Pertanian", "Perikanan", "Teknologi", "Ekonomi Kreatif"]),
  ...cat("Berita", ["Kegiatan Desa", "Budaya", "Wisata", "Pengembangan", "Ekonomi", "Lingkungan", "Pengumuman"]),
];

const HEADS = ["Drs. Sutarno", "Ir. Wulandari", "H. Fauzi, M.Si.", "Dra. Endang S.", "Bayu Aji, S.STP."];
export const regions: Region[] = [
  { id: "rg-jateng", level: "Provinsi", name: "Jawa Tengah", parent: "Indonesia", head: "Gubernur Jawa Tengah", lat: -7.15, lng: 110.14 },
  ...Array.from(new Set(villages.map((v) => v.regency))).map((name, i): Region => {
    const v = villages.find((x) => x.regency === name)!;
    return { id: `rg-kab-${i}`, level: "Kabupaten/Kota", name, parent: "Jawa Tengah", head: HEADS[i % HEADS.length] ?? "", lat: v.lat, lng: v.lng };
  }),
  ...Array.from(new Set(villages.map((v) => v.district))).map((name, i): Region => {
    const v = villages.find((x) => x.district === name)!;
    return { id: `rg-kec-${i}`, level: "Kecamatan", name, parent: v.regency, head: HEADS[(i + 2) % HEADS.length] ?? "", lat: v.lat, lng: v.lng };
  }),
  { id: "rg-kec-x1", level: "Kecamatan", name: "Mungkid", parent: "Magelang", head: "Drs. Hartono", lat: -7.58, lng: 110.25 },
  { id: "rg-kec-x2", level: "Kecamatan", name: "Salaman", parent: "Magelang", head: "Sri Rejeki, S.H.", lat: -7.58, lng: 110.13 },
];

export const rolePermissions: RolePermission[] = [
  { id: "rp1", role: "masyarakat", label: "Masyarakat", description: "Warga desa yang menyampaikan pengaduan dan aspirasi.", permissions: ["Kirim laporan", "Lihat status laporan"] },
  { id: "rp2", role: "umkm", label: "Pemilik UMKM", description: "Pelaku usaha yang mengelola profil dan produk.", permissions: ["Kelola profil usaha", "Kelola produk", "Lihat statistik"] },
  { id: "rp3", role: "mitra", label: "Investor / Mitra", description: "Mitra pembangunan yang mengajukan proposal kerja sama.", permissions: ["Ajukan proposal", "Komunikasi privat", "Jadwalkan pertemuan", "Pantau proyek"] },
  { id: "rp4", role: "desa", label: "Perangkat Desa", description: "Pengelola konten dan layanan desa.", permissions: ["Kelola konten desa", "Kelola proposal", "Tindak lanjuti laporan", "Kelola staf"] },
  { id: "rp5", role: "kecamatan", label: "Admin Kecamatan", description: "Pemantau desa dalam satu kecamatan.", permissions: ["Pantau desa kecamatan", "Unduh laporan"] },
  { id: "rp6", role: "kabupaten", label: "Admin Kabupaten/Kota", description: "Pemantau kecamatan dan desa dalam satu kabupaten.", permissions: ["Kelola kecamatan", "Pantau desa kabupaten", "Unduh laporan"] },
  { id: "rp7", role: "provinsi", label: "Admin Provinsi", description: "Pemantau pembangunan desa se-Jawa Tengah.", permissions: ["Pantau seluruh wilayah", "Unduh laporan"] },
  { id: "rp8", role: "super", label: "Super Admin", description: "Pengelola platform DESANUSA.", permissions: ["Kelola pengguna", "Kelola peran", "Kelola wilayah", "Kelola kategori", "Pengaturan platform", "Lihat log audit"] },
];

export const ALL_PERMISSIONS = Array.from(new Set(rolePermissions.flatMap((r) => r.permissions)));

export const settings: Settings = {
  platformName: "DESANUSA",
  tagline: "Smart Village & Regional Development Platform",
  supportEmail: "desanusa@gmail.com",
  supportPhone: "082111142229",
  registrationOpen: true,
  maintenance: false,
  proposalReviewDays: 7,
};
