// Image library. Data records store the KEY (e.g. "kemuning"), never the bundled URL,
// so records saved in localStorage keep working after a rebuild.
const files = import.meta.glob<string>("../../assets/img/*.jpg", {
  eager: true,
  query: "?url",
  import: "default",
});

export const images: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) {
  const key = path.split("/").pop()?.replace(".jpg", "");
  if (key) images[key] = url;
}

export const imageLabels: Record<string, string> = {
  "hero-jateng": "Panorama sawah & gunung",
  kemuning: "Kebun teh",
  jumog: "Air terjun",
  dieng: "Dataran tinggi berkabut",
  "candi-arjuna": "Candi",
  "telaga-warna": "Telaga",
  sikunir: "Matahari terbit",
  candirejo: "Jalan desa & andong",
  menoreh: "Perbukitan Menoreh",
  samiran: "Desa lereng gunung",
  "sapi-perah": "Peternakan sapi perah",
  ponggok: "Umbul mata air",
  karimunjawa: "Pantai & perahu",
  lerep: "Pasar tepi sungai",
  batik: "Batik tulis",
  "teh-produk": "Produk teh",
  carica: "Manisan carica",
  kopi: "Kopi",
  anyaman: "Kerajinan anyaman",
  "susu-olahan": "Olahan susu",
  kirab: "Kirab budaya",
  sayur: "Panen sayur",
  homestay: "Homestay joglo",
  musyawarah: "Musyawarah desa",
  kuliner: "Kuliner desa",
};

export const imageKeys = Object.keys(imageLabels);

/** Resolve an image key (or a full/data URL from an upload) to something an <img> can load. */
export function imgUrl(key: string | undefined): string {
  if (!key) return images["hero-jateng"] ?? "";
  if (key.startsWith("http") || key.startsWith("data:") || key.startsWith("/")) return key;
  return images[key] ?? images["hero-jateng"] ?? "";
}
