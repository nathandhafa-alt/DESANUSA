import type { EventItem, News, Opportunity, Potential, Product, Tourism, Umkm } from "@/types";
import { villages } from "./villages";

const vOf = (id: string) => villages.find((v) => v.id === id)!;
const near = (id: string, i: number) => {
  const v = vOf(id);
  return { lat: v.lat + 0.004 * (i + 1) * (i % 2 ? 1 : -1), lng: v.lng + 0.005 * (i + 1) };
};

const FAS = ["Area parkir", "Toilet", "Musala", "Warung makan", "Pemandu lokal"];

function t(
  id: string, villageId: string, name: string, category: string, image: string, description: string,
  hours: string, ticket: string, extra: string[], gallery: string[], featured = false,
): Tourism {
  const n = Number(id.replace(/\D/g, ""));
  return {
    id, villageId, name, category, image, description, hours, ticket, featured,
    gallery: [image, ...gallery],
    facilities: [...FAS, ...extra],
    accessibility:
      "Dapat dijangkau kendaraan roda dua dan roda empat hingga area parkir. Jalur menuju lokasi utama berupa jalan setapak; sebagian area menanjak sehingga pengguna kursi roda memerlukan pendamping.",
    ...near(villageId, n % 3),
  };
}

export const tourism: Tourism[] = [
  t("w1", "kemuning", "Kebun Teh Kemuning", "Alam", "kemuning", "Hamparan kebun teh seluas ratusan hektare dengan jalur tea walk, spot foto, dan pengalaman memetik teh bersama pemetik lokal saat pagi berkabut.", "Setiap hari, 06.00–17.00 WIB", "Rp10.000 / orang", ["Jalur tea walk", "Spot foto", "Sewa ATV"], ["teh-produk", "sayur"], true),
  t("w2", "kemuning", "Air Terjun Jumog", "Alam", "jumog", "Air terjun setinggi 30 meter yang tersembunyi di lembah hijau, dijuluki 'surga yang hilang'. Jalur 116 anak tangga membawa pengunjung ke kolam alami yang sejuk.", "Setiap hari, 08.00–17.00 WIB", "Rp10.000 / orang", ["Gazebo", "Kolam anak"], ["kemuning", "kuliner"], true),
  t("w3", "kemuning", "Kampung Homestay Lawu", "Budaya", "homestay", "Menginap di rumah joglo warga, belajar membuat teh, dan mengikuti aktivitas harian masyarakat lereng Lawu.", "Check-in 14.00 WIB", "Mulai Rp250.000 / malam", ["Sarapan", "Wi-Fi"], ["kuliner", "kirab"]),
  t("w4", "dieng-kulon", "Kompleks Candi Arjuna", "Budaya", "candi-arjuna", "Gugusan candi Hindu abad ke-8 di tengah padang rumput berkabut, pusat prosesi ruwatan rambut gimbal setiap Agustus.", "Setiap hari, 07.00–17.00 WIB", "Rp20.000 / orang", ["Museum Kailasa", "Sewa jaket"], ["dieng", "kirab"], true),
  t("w5", "dieng-kulon", "Telaga Warna", "Alam", "telaga-warna", "Telaga vulkanik yang airnya berubah warna hijau, biru, hingga kekuningan karena kandungan belerang dan pantulan cahaya.", "Setiap hari, 07.00–16.30 WIB", "Rp22.500 / orang", ["Menara pandang", "Jalur trekking"], ["dieng", "sikunir"], true),
  t("w6", "sembungan", "Bukit Sikunir", "Alam", "sikunir", "Titik terbaik menikmati golden sunrise di atas lautan awan dengan latar Gunung Sindoro, Sumbing, Merbabu, dan Merapi.", "Setiap hari, 03.30–10.00 WIB", "Rp15.000 / orang", ["Area kemah", "Sewa tenda"], ["dieng", "telaga-warna"], true),
  t("w7", "candirejo", "Tur Andong Keliling Desa", "Budaya", "candirejo", "Berkeliling desa dengan andong melewati kebun tumpang sari, industri rumahan slondok, dan sanggar gamelan.", "Setiap hari, 07.00–16.00 WIB", "Rp150.000 / andong", ["Andong", "Welcome drink"], ["homestay", "anyaman"], true),
  t("w8", "candirejo", "Watu Kendil & Sunrise Menoreh", "Alam", "menoreh", "Pendakian ringan menuju batu raksasa Watu Kendil untuk melihat kabut pagi menyelimuti lembah Borobudur.", "Setiap hari, 04.30–09.00 WIB", "Rp25.000 / orang", ["Pemandu trekking"], ["candirejo"]),
  t("w9", "wanurejo", "Balkondes & Galeri Seni Wanurejo", "Budaya", "batik", "Balai ekonomi desa dengan galeri batik, sanggar tari, dan kelas kerajinan bambu bagi wisatawan.", "Setiap hari, 09.00–20.00 WIB", "Gratis (kelas mulai Rp50.000)", ["Kelas membatik", "Kafe"], ["anyaman", "menoreh"]),
  t("w10", "samiran", "Bukit Sanjaya & New Selo", "Alam", "samiran", "Gardu pandang dengan panorama Merapi dari jarak dekat, titik awal pendakian, dan area kemah keluarga.", "Setiap hari, 06.00–18.00 WIB", "Rp10.000 / orang", ["Gardu pandang", "Area kemah"], ["sikunir", "sayur"], true),
  t("w11", "samiran", "Wisata Edukasi Sapi Perah", "Edukasi", "sapi-perah", "Belajar memerah susu, memberi pakan, dan mengolah susu menjadi yogurt bersama kelompok ternak Samiran.", "Selasa–Minggu, 07.00–15.00 WIB", "Rp35.000 / orang", ["Kelas olahan susu"], ["susu-olahan", "samiran"]),
  t("w12", "ponggok", "Umbul Ponggok", "Alam", "ponggok", "Kolam mata air alami seluas 6.000 m² dengan ribuan ikan, tempat snorkeling dan foto bawah air yang ikonik.", "Setiap hari, 07.00–17.00 WIB", "Rp20.000 / orang", ["Sewa alat snorkeling", "Foto bawah air", "Loker"], ["kuliner"], true),
  t("w13", "karimunjawa", "Pantai Tanjung Gelam", "Bahari", "karimunjawa", "Pantai pasir putih dengan pohon kelapa miring dan matahari terbenam paling terkenal di Karimunjawa.", "Setiap hari, 24 jam", "Rp5.000 / orang", ["Sewa kano", "Warung seafood"], ["kuliner"], true),
  t("w14", "lerep", "Pasar Kuliner Jadul Lerep", "Kuliner", "lerep", "Pasar tradisional tepi sungai yang buka tiap Minggu Pon; pengunjung bertransaksi dengan kepeng kayu dan menikmati jajanan tempo dulu.", "Minggu Pon, 06.00–11.00 WIB", "Gratis (tukar kepeng mulai Rp3.000)", ["Panggung seni", "Area lesehan"], ["kuliner", "kirab"]),
];

function u(
  id: string, villageId: string, name: string, category: string, image: string, owner: string,
  since: number, description: string, ownerId?: string,
): Umkm {
  const n = Number(id.replace(/\D/g, ""));
  const v = vOf(villageId);
  const base: Umkm = {
    id, villageId, name, category, image, owner, since, description,
    address: `Dukuh ${["Krajan", "Ngemplak", "Sumbersari", "Tegalrejo"][n % 4]} RT 0${(n % 4) + 1}/RW 0${(n % 3) + 1}, ${v.name}, Kab. ${v.regency}`,
    phone: `0812-0000-00${String(n).padStart(2, "0")}`,
    ...near(villageId, (n + 1) % 3),
  };
  return ownerId ? { ...base, ownerId } : base;
}

export const umkm: Umkm[] = [
  u("u1", "kemuning", "Teh Kemuning Asri", "Minuman", "teh-produk", "Bambang Sutrisno", 2014, "Rumah produksi teh artisan dari pucuk pilihan kebun Kemuning: teh hijau, teh hitam ortodoks, dan teh oolong.", "usr-umkm"),
  u("u2", "kemuning", "Dapur Mbok Yem", "Kuliner", "kuliner", "Ngatiyem", 2009, "Warung makan khas lereng Lawu dengan sate kelinci, nasi jagung, dan wedang jahe gula aren."),
  u("u3", "kemuning", "Kopi Lawu Ngargoyoso", "Minuman", "kopi", "Yoga Pratama", 2019, "Kopi arabika lereng Lawu yang diproses natural dan honey oleh kelompok tani muda."),
  u("u4", "dieng-kulon", "Carica Gemilang Dieng", "Makanan Olahan", "carica", "Siti Khotimah", 2011, "Produsen manisan carica dan keripik kentang khas Dieng dengan izin PIRT."),
  u("u5", "dieng-kulon", "Purwaceng Mbah Karto", "Minuman", "kopi", "Kartono", 2006, "Minuman herbal purwaceng dan kopi Dieng yang diracik secara tradisional."),
  u("u6", "candirejo", "Anyaman Pandan Menoreh", "Kerajinan", "anyaman", "Sri Lestari", 2012, "Kelompok perajin perempuan yang membuat tas, tikar, dan keranjang dari pandan dan bambu."),
  u("u7", "candirejo", "Slondok Bu Marni", "Makanan Olahan", "kuliner", "Marni", 2001, "Kerupuk singkong renyah khas Magelang yang diproduksi rumahan."),
  u("u8", "wanurejo", "Batik Tulis Wanurejo", "Kerajinan", "batik", "Nuryanto", 2008, "Sanggar batik tulis dengan motif relief Borobudur dan pewarna alam."),
  u("u9", "samiran", "Susu Segar Merbabu", "Makanan Olahan", "susu-olahan", "Koperasi Tani Ternak Samiran", 2010, "Olahan susu sapi segar: yogurt, keju mozarella, dan permen susu."),
  u("u10", "samiran", "Sayur Sehat Selo", "Pertanian", "sayur", "Paryanto", 2016, "Pemasok sayur dataran tinggi: wortel, kubis, brokoli, dan daun bawang langsung dari petani."),
  u("u11", "ponggok", "Nila Crispy Tirta", "Kuliner", "kuliner", "BUMDes Tirta Mandiri", 2015, "Olahan ikan nila hasil budidaya warga: nila crispy, abon, dan keripik kulit ikan."),
  u("u12", "karimunjawa", "Oleh-oleh Bahari Karimun", "Makanan Olahan", "kuliner", "Hj. Rohmah", 2013, "Kerupuk ikan tenggiri, terasi, dan ikan asin kemasan hasil tangkapan nelayan."),
  u("u13", "lerep", "Kopi Sirap Ungaran", "Minuman", "kopi", "Hadi Santoso", 2017, "Kopi robusta dan arabika lereng Ungaran dari kebun rakyat Lerep."),
  u("u14", "sembungan", "Kentang Sikunir", "Pertanian", "sayur", "Kelompok Tani Cebong", 2015, "Kentang granola Dieng dan keripik kentang aneka rasa."),
];

const p = (id: string, umkmId: string, name: string, category: string, price: number, stock: number, sold: number, image: string, description: string): Product =>
  ({ id, umkmId, name, category, price, stock, sold, image, description });

export const products: Product[] = [
  p("p1", "u1", "Teh Hijau Kemuning 100 g", "Teh", 35000, 120, 842, "teh-produk", "Pucuk teh hijau petikan pagi, aroma segar dengan rasa manis ringan."),
  p("p2", "u1", "Teh Hitam Ortodoks 100 g", "Teh", 30000, 80, 615, "teh-produk", "Teh hitam digulung tangan dengan seduhan pekat berwarna tembaga."),
  p("p3", "u1", "Teh Oolong Lawu 50 g", "Teh", 55000, 40, 231, "teh-produk", "Oksidasi sedang, aroma bunga, cocok diseduh berulang."),
  p("p4", "u1", "Paket Hampers Teh", "Paket", 150000, 25, 97, "teh-produk", "Tiga varian teh dalam kemasan besek bambu, cocok untuk oleh-oleh."),
  p("p5", "u2", "Sate Kelinci (10 tusuk)", "Makanan", 30000, 60, 1520, "kuliner", "Sate kelinci bumbu kacang khas lereng Lawu."),
  p("p6", "u2", "Nasi Jagung Komplet", "Makanan", 18000, 50, 980, "kuliner", "Nasi jagung dengan sayur lodeh, tempe bacem, dan ikan asin."),
  p("p7", "u3", "Arabika Lawu Natural 200 g", "Kopi", 85000, 45, 310, "kopi", "Catatan rasa buah merah dan gula aren, sangrai medium."),
  p("p8", "u3", "Kopi Tubruk Sachet (10 pcs)", "Kopi", 40000, 100, 420, "kopi", "Kopi bubuk siap seduh untuk perjalanan."),
  p("p9", "u4", "Manisan Carica 250 ml", "Manisan", 12000, 300, 4210, "carica", "Buah carica dalam sirup, segar disajikan dingin."),
  p("p10", "u4", "Carica Isi 6 Botol", "Manisan", 65000, 90, 1280, "carica", "Paket oleh-oleh carica dalam dus."),
  p("p11", "u4", "Keripik Kentang Dieng 200 g", "Camilan", 25000, 150, 890, "sayur", "Keripik kentang granola, tersedia rasa original dan balado."),
  p("p12", "u5", "Purwaceng Kopi 10 Sachet", "Herbal", 45000, 70, 540, "kopi", "Perpaduan kopi dan herbal purwaceng khas Dieng."),
  p("p13", "u6", "Tas Anyaman Pandan", "Kerajinan", 120000, 30, 265, "anyaman", "Tas tangan anyaman pandan dengan lapisan kain lurik."),
  p("p14", "u6", "Keranjang Bambu Set 3", "Kerajinan", 95000, 20, 144, "anyaman", "Keranjang serbaguna tiga ukuran."),
  p("p15", "u7", "Slondok Original 250 g", "Camilan", 15000, 200, 2300, "kuliner", "Kerupuk singkong renyah gurih."),
  p("p16", "u8", "Kain Batik Tulis Motif Relief", "Batik", 650000, 12, 58, "batik", "Batik tulis katun primisima 2 meter, pewarna alam."),
  p("p17", "u8", "Selendang Batik Cap", "Batik", 120000, 40, 190, "batik", "Selendang batik cap motif stupa."),
  p("p18", "u9", "Yogurt Merbabu 250 ml", "Olahan Susu", 12000, 150, 3100, "susu-olahan", "Yogurt susu segar tanpa pengawet, aneka rasa buah."),
  p("p19", "u9", "Keju Mozarella 250 g", "Olahan Susu", 48000, 35, 410, "susu-olahan", "Keju mozarella dari susu sapi Samiran."),
  p("p20", "u9", "Permen Susu 200 g", "Olahan Susu", 20000, 90, 760, "susu-olahan", "Permen karamel susu legit."),
  p("p21", "u10", "Paket Sayur Segar 5 kg", "Sayur", 60000, 40, 520, "sayur", "Wortel, kubis, brokoli, dan daun bawang panen pagi."),
  p("p22", "u11", "Nila Crispy 250 g", "Olahan Ikan", 35000, 80, 1340, "kuliner", "Fillet nila goreng renyah siap santap."),
  p("p23", "u11", "Abon Nila 100 g", "Olahan Ikan", 28000, 60, 610, "kuliner", "Abon ikan nila gurih manis."),
  p("p24", "u12", "Kerupuk Tenggiri 500 g", "Olahan Ikan", 45000, 100, 870, "kuliner", "Kerupuk ikan tenggiri mentah siap goreng."),
  p("p25", "u13", "Robusta Ungaran 200 g", "Kopi", 55000, 60, 350, "kopi", "Robusta fine dengan rasa cokelat dan rempah."),
  p("p26", "u14", "Kentang Granola 5 kg", "Sayur", 75000, 50, 430, "sayur", "Kentang segar Dieng ukuran AB."),
];

const pot = (id: string, villageId: string, title: string, category: string, image: string, location: string, description: string, condition: string, development: string, needs: string): Potential =>
  ({ id, villageId, title, category, image, location, description, condition, development, needs });

export const potentials: Potential[] = [
  pot("pt1", "kemuning", "Perkebunan Teh Rakyat", "Perkebunan", "kemuning", "Dukuh Kemuning & Badan", "Sekitar 430 hektare kebun teh yang dikelola perusahaan dan petani plasma menjadi lanskap utama desa.", "Produktivitas 1,8 ton pucuk kering/ha/tahun; sebagian tanaman berumur lebih dari 40 tahun.", "Pengolahan teh artisan bernilai tinggi dan wisata edukasi teh sepanjang tahun.", "Peremajaan tanaman, mesin pengolahan skala kecil, dan pelatihan cupping."),
  pot("pt2", "kemuning", "Hortikultura Dataran Tinggi", "Pertanian", "sayur", "Dukuh Tanen", "Wortel, kubis, dan daun bawang ditanam bergilir oleh 210 keluarga tani.", "Panen 3 kali setahun dengan pemasaran melalui tengkulak.", "Rantai pasok langsung ke hotel dan restoran Solo Raya.", "Gudang pendingin dan pendampingan sertifikasi Prima 3."),
  pot("pt3", "kemuning", "Tradisi Dukutan & Kirab Tumpeng", "Budaya dan Tradisi", "kirab", "Seluruh dukuh", "Upacara bersih desa tahunan dengan kirab hasil bumi dan kesenian reog.", "Diselenggarakan swadaya warga setiap tahun.", "Agenda wisata budaya tahunan berskala kabupaten.", "Dokumentasi, promosi digital, dan dukungan sponsor."),
  pot("pt4", "kemuning", "Mata Air Lereng Lawu", "Sumber Daya Alam", "jumog", "Hutan desa sisi timur", "Tujuh mata air yang memasok air bersih dan irigasi tiga desa.", "Debit stabil, dikelola kelompok pengguna air.", "Air minum desa dalam kemasan melalui BUMDes.", "Kajian kelayakan dan izin pengusahaan."),
  pot("pt5", "kemuning", "Pemandu & Barista Muda", "Sumber Daya Manusia", "kopi", "Karang Taruna", "45 pemuda terlatih sebagai pemandu wisata, barista, dan pengelola homestay.", "Aktif melalui Pokdarwis dan Karang Taruna.", "Layanan wisata profesional bersertifikat.", "Sertifikasi kompetensi dan kelas bahasa asing."),
  pot("pt6", "dieng-kulon", "Kentang Granola Dieng", "Pertanian", "sayur", "Lahan terasering Dieng Kulon", "Komoditas utama petani Dieng dengan kualitas umbi yang dikenal nasional.", "Produktivitas 18 ton/ha, tantangan erosi lahan.", "Pertanian konservasi dan pengolahan keripik.", "Bibit bersertifikat dan teknologi konservasi tanah."),
  pot("pt7", "dieng-kulon", "Ruwatan Rambut Gimbal", "Budaya dan Tradisi", "candi-arjuna", "Kompleks Candi Arjuna", "Tradisi pemotongan rambut gimbal anak Dieng yang menjadi inti Dieng Culture Festival.", "Rutin digelar tiap Agustus dan menarik puluhan ribu pengunjung.", "Wisata budaya berkelanjutan dengan kuota pengunjung.", "Manajemen event dan pengelolaan sampah."),
  pot("pt8", "candirejo", "Pertanian Tumpang Sari", "Pertanian", "candirejo", "Dusun Sangen", "Pepaya, cabai, singkong, dan rambutan ditanam bersama dalam satu lahan.", "Dikelola 180 keluarga tani.", "Paket wisata petik buah dan kelas memasak.", "Pendampingan agrowisata."),
  pot("pt9", "candirejo", "Koperasi Desa Wisata", "Ekonomi Lokal", "homestay", "Sekretariat Desa Wisata", "Koperasi yang mengelola 22 homestay, andong, dan pemandu dengan sistem bagi hasil.", "Omzet stabil dengan anggota 120 warga.", "Platform pemesanan daring terpadu.", "Sistem reservasi digital."),
  pot("pt10", "samiran", "Peternakan Sapi Perah", "Peternakan", "sapi-perah", "Dukuh Samiran & Pojok", "Lebih dari 900 ekor sapi perah menghasilkan sekitar 7.000 liter susu per hari.", "Susu disetor ke koperasi; nilai tambah masih rendah.", "Unit pengolahan susu pasteurisasi dan keju.", "Cooling unit, mesin pasteurisasi, dan pelatihan."),
  pot("pt11", "samiran", "Sayur Organik Lereng Merbabu", "Pertanian", "sayur", "Dukuh Ngaglik", "Lahan vulkanik subur untuk brokoli, wortel, dan tembakau.", "40 ha mulai beralih ke organik.", "Merek sayur organik Selo.", "Sertifikasi organik dan green house."),
  pot("pt12", "ponggok", "Budidaya Ikan Nila", "Perikanan", "ponggok", "Kolam air deras Ponggok", "Kolam air deras memanfaatkan aliran umbul untuk budidaya nila merah.", "Produksi 1,2 ton per minggu.", "Pengolahan fillet beku dan ekspor.", "Cold storage dan sertifikasi CBIB."),
  pot("pt13", "karimunjawa", "Perikanan Tangkap & Rumput Laut", "Perikanan", "karimunjawa", "Pesisir Karimunjawa", "Nelayan tradisional dan budidaya rumput laut menjadi mata pencaharian utama.", "Bergantung musim; nilai tambah rendah.", "Pengolahan hasil laut dan ekowisata bahari.", "Pabrik es mini dan pelatihan olahan."),
  pot("pt14", "lerep", "Kuliner Tradisional", "Budaya dan Tradisi", "kuliner", "Pasar Jadul Lerep", "Puluhan resep jajanan tempo dulu yang dijaga para ibu PKK.", "Dijual rutin di Pasar Jadul.", "Kelas memasak dan katering wisata.", "Dapur produksi bersama."),
  pot("pt15", "sembungan", "Telaga Cebong", "Sumber Daya Alam", "telaga-warna", "Telaga Cebong", "Telaga alami sumber irigasi kentang sekaligus area kemah.", "Mengalami pendangkalan.", "Ekowisata telaga dan konservasi.", "Normalisasi telaga dan penataan area kemah."),
  pot("pt16", "wanurejo", "Sentra Batik & Kerajinan", "Ekonomi Lokal", "batik", "Dusun Tingal", "Lebih dari 60 perajin batik, bambu, dan gerabah.", "Pemasaran masih bergantung wisatawan Borobudur.", "Etalase daring dan ekspor kerajinan.", "Pelatihan desain dan pemasaran digital."),
];

function o(
  id: string, villageId: string, title: string, category: string, cooperation: string, image: string,
  value: string, description: string, status: Opportunity["status"] = "Terbuka",
): Opportunity {
  return {
    id, villageId, title, category, cooperation, image, value, description, status,
    conditions: "Lahan dan aset dasar tersedia serta berstatus jelas milik desa/BUMDes. Kelompok pengelola sudah terbentuk dan aktif.",
    development: "Peningkatan kapasitas produksi, kualitas layanan, dan akses pasar sehingga manfaat ekonomi dirasakan langsung oleh warga.",
    needs: ["Pendanaan pengembangan sarana", "Pendampingan manajemen dan pemasaran", "Transfer teknologi dan pelatihan SDM"],
    benefits: ["Bagi hasil sesuai kesepakatan musyawarah desa", "Akses bahan baku dan tenaga kerja lokal", "Dampak sosial terukur bagi warga desa"],
    partnership: "Mitra berpengalaman minimal 2 tahun di bidang terkait, bersedia bekerja sama dengan BUMDes dan mematuhi peraturan desa.",
    documents: ["Profil Peluang.pdf", "Peta Lokasi.pdf", "Berita Acara Musyawarah Desa.pdf"],
  };
}

export const opportunities: Opportunity[] = [
  o("o1", "kemuning", "Rumah Produksi Teh Artisan Kemuning", "Agroindustri", "Bagi Hasil", "teh-produk", "Rp850 juta", "Pembangunan rumah produksi teh artisan skala kecil yang dikelola BUMDes bersama kelompok tani untuk memproduksi teh premium."),
  o("o2", "kemuning", "Pengembangan Glamping Kebun Teh", "Pariwisata", "Kerja Sama Operasional", "kemuning", "Rp1,2 miliar", "Penataan 1,5 hektare lahan desa menjadi area glamping ramah lingkungan dengan 12 tenda dan restoran."),
  o("o3", "kemuning", "Gudang Pendingin Hortikultura", "Pertanian", "Hibah & Pendampingan", "sayur", "Rp400 juta", "Fasilitas penyimpanan dingin untuk memperpanjang umur simpan sayur petani.", "Dalam Proses"),
  o("o4", "dieng-kulon", "Pengolahan Carica Terpadu", "Agroindustri", "Bagi Hasil", "carica", "Rp600 juta", "Sentra pengolahan carica higienis berstandar BPOM untuk 30 UMKM."),
  o("o5", "dieng-kulon", "Homestay Hemat Energi Dieng", "Pariwisata", "CSR", "dieng", "Rp350 juta", "Program pemasangan pemanas air tenaga surya untuk 40 homestay warga."),
  o("o6", "candirejo", "Platform Reservasi Desa Wisata", "Teknologi", "Kemitraan Teknologi", "candirejo", "Rp250 juta", "Sistem pemesanan daring paket wisata, homestay, dan andong milik koperasi."),
  o("o7", "samiran", "Unit Pasteurisasi Susu Samiran", "Agroindustri", "Bagi Hasil", "susu-olahan", "Rp950 juta", "Unit pengolahan susu pasteurisasi dan keju berkapasitas 3.000 liter per hari."),
  o("o8", "ponggok", "Cold Storage Fillet Nila", "Perikanan", "Kerja Sama Operasional", "ponggok", "Rp700 juta", "Fasilitas pembekuan dan pengemasan fillet nila untuk pasar ritel modern."),
  o("o9", "karimunjawa", "Ekowisata Mangrove & Edukasi Bahari", "Pariwisata", "Kerja Sama Operasional", "karimunjawa", "Rp500 juta", "Jalur trekking mangrove, pusat informasi, dan paket edukasi konservasi."),
  o("o10", "wanurejo", "Etalase Digital Kerajinan Borobudur", "Ekonomi Kreatif", "Kemitraan Teknologi", "batik", "Rp180 juta", "Toko daring bersama dan studio foto produk untuk perajin Wanurejo."),
  o("o11", "lerep", "Dapur Produksi Kuliner Jadul", "Ekonomi Kreatif", "CSR", "kuliner", "Rp220 juta", "Dapur bersama berstandar keamanan pangan untuk kelompok PKK.", "Ditutup"),
];

function n(
  id: string, villageId: string, title: string, category: string, image: string, date: string,
  author: string, excerpt: string, featured = false,
): News {
  return {
    id, villageId, title, category, image, date, author, excerpt, featured,
    content: [
      excerpt,
      "Kegiatan ini melibatkan pemerintah desa, kelompok masyarakat, dan pelaku usaha setempat. Kepala desa menyampaikan bahwa partisipasi warga menjadi kunci agar manfaat program dirasakan merata hingga tingkat dukuh.",
      "Ke depan, pemerintah desa akan menindaklanjuti hasil kegiatan melalui musyawarah desa serta membuka ruang kolaborasi dengan mitra pembangunan melalui platform DESANUSA. Warga dapat mengikuti perkembangan dan menyampaikan masukan melalui kanal aspirasi desa.",
    ].join("\n\n"),
  };
}

export const news: News[] = [
  n("n1", "kemuning", "Panen Raya Teh Kemuning Dibuka dengan Kirab Tumpeng", "Kegiatan Desa", "kirab", "2026-11-18", "Tim Media Desa Kemuning", "Ratusan warga mengarak tumpeng hasil bumi menandai dimulainya musim petik teh akhir tahun.", true),
  n("n2", "kemuning", "Pelatihan Barista untuk 30 Pemuda Karang Taruna", "Pengembangan", "kopi", "2026-11-10", "Dwi Astuti", "Pelatihan tiga hari membekali pemuda desa dengan keterampilan seduh manual dan pengelolaan kedai."),
  n("n3", "kemuning", "Jalur Tea Walk Baru Sepanjang 2,4 Km Resmi Dibuka", "Wisata", "kemuning", "2026-10-28", "Pokdarwis Kemuning", "Jalur baru menghubungkan kebun teh dengan Air Terjun Jumog dan dilengkapi papan interpretasi."),
  n("n4", "kemuning", "Pengumuman: Jadwal Posyandu dan Vaksinasi November", "Pengumuman", "musyawarah", "2026-11-02", "Pemerintah Desa Kemuning", "Layanan posyandu digelar di lima pos dukuh sesuai jadwal yang telah ditetapkan."),
  n("n5", "dieng-kulon", "Dieng Culture Festival Catat 42 Ribu Pengunjung", "Budaya", "candi-arjuna", "2026-08-25", "Panitia DCF", "Prosesi ruwatan rambut gimbal dan festival lampion kembali menjadi magnet wisatawan.", true),
  n("n6", "dieng-kulon", "Petani Dieng Mulai Terapkan Terasering Konservasi", "Pengembangan", "sayur", "2026-10-05", "Kelompok Tani Perkasa", "Sebanyak 25 hektare lahan kentang ditata ulang untuk menekan erosi."),
  n("n7", "candirejo", "Candirejo Terima Kunjungan Studi dari 12 Desa", "Kegiatan Desa", "candirejo", "2026-11-06", "Koperasi Desa Wisata", "Peserta belajar pengelolaan homestay dan sistem bagi hasil koperasi."),
  n("n8", "samiran", "Koperasi Susu Samiran Luncurkan Yogurt Rasa Lokal", "Pengembangan", "susu-olahan", "2026-10-19", "Koperasi Tani Ternak", "Varian stroberi Selo dan jahe madu melengkapi produk olahan susu desa.", true),
  n("n9", "ponggok", "BUMDes Ponggok Bagikan Sisa Hasil Usaha untuk Warga", "Ekonomi", "musyawarah", "2026-09-30", "BUMDes Tirta Mandiri", "Pendapatan wisata umbul kembali disalurkan untuk jaminan kesehatan dan beasiswa."),
  n("n10", "karimunjawa", "Nelayan dan Pemandu Selam Bersihkan Terumbu Karang", "Lingkungan", "karimunjawa", "2026-10-12", "Pokdarwis Bahari", "Aksi bersih laut mengangkat 310 kg sampah dari tiga titik selam."),
  n("n11", "lerep", "Pasar Jadul Lerep Hadirkan 60 Lapak Kuliner Tempo Dulu", "Budaya", "lerep", "2026-11-15", "Pokdarwis Rukun Santoso", "Pengunjung memadati pasar tepi sungai sejak pagi untuk menukar kepeng."),
  n("n12", "wanurejo", "Perajin Wanurejo Ikuti Pameran Kriya Nasional", "Ekonomi", "batik", "2026-11-01", "Sanggar Batik Wanurejo", "Batik motif relief Borobudur mendapat pesanan dari tiga kota."),
  n("n13", "sembungan", "Penataan Jalur Pendakian Sikunir Rampung", "Wisata", "sikunir", "2026-10-22", "Pemdes Sembungan", "Pagar pengaman dan anak tangga baru dipasang sepanjang 800 meter."),
];

const e = (id: string, villageId: string, title: string, category: string, date: string, place: string, description: string): EventItem =>
  ({ id, villageId, title, category, date, place, description });

export const events: EventItem[] = [
  e("e1", "kemuning", "Festival Teh Kemuning", "Budaya", "2026-12-13", "Lapangan Kemuning", "Pameran teh, lomba seduh, dan pentas reog."),
  e("e2", "kemuning", "Musyawarah Desa RKPDes 2027", "Pemerintahan", "2026-12-04", "Balai Desa Kemuning", "Penyusunan rencana kerja pemerintah desa tahun 2027."),
  e("e3", "kemuning", "Kerja Bakti Jalur Jumog", "Lingkungan", "2026-11-30", "Air Terjun Jumog", "Bersih jalur dan penanaman 200 bibit pohon."),
  e("e4", "dieng-kulon", "Jazz Atas Awan Akhir Tahun", "Budaya", "2026-12-27", "Kompleks Candi Arjuna", "Konser musik dan pelepasan lampion."),
  e("e5", "candirejo", "Saparan Candirejo", "Budaya", "2026-12-20", "Balai Desa Candirejo", "Kirab budaya dan pentas jathilan."),
  e("e6", "samiran", "Festival Susu & Sayur Selo", "Ekonomi", "2026-12-06", "Lapangan Samiran", "Bazar produk tani ternak dan lomba olahan susu."),
];
