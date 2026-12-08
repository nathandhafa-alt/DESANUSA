import { useEffect } from "react";
import { toast } from "sonner";
import {
  desanusaService,
  type ApiProduct,
  type ApiTourism,
  type ApiUmkm,
} from "@/services/desanusaService";
import { db } from "@/services/store";
import {
  mapApiProductToDomain,
  mapApiTourismToDomain,
  mapApiUmkmToDomain,
  mapApiVillageToDomain,
  VILLAGE_DATA_CHANGED_EVENT,
} from "@/services/villageData";

export function VillageDataBootstrap() {
  useEffect(() => {
    let active = true;
    let requestId = 0;

    const loadPublicData = async () => {
      const currentRequestId = ++requestId;
      const [villagesResult, tourismResult, umkmResult, productsResult] = await Promise.allSettled([
        desanusaService.getVillages(),
        desanusaService.getTourism<ApiTourism>(),
        desanusaService.getUmkms<ApiUmkm>({ per_page: 100 }),
        desanusaService.getProducts<ApiProduct>({ per_page: 100 }),
      ]);
      if (!active || currentRequestId !== requestId) return;

      if (villagesResult.status === "fulfilled") {
        db.set({ villages: villagesResult.value.map(mapApiVillageToDomain) });
      } else {
        console.error("Gagal memuat daftar desa dari API.", villagesResult.reason);
        toast.error("Data desa gagal dimuat dari server. Periksa koneksi API lalu muat ulang.");
      }

      if (tourismResult.status === "fulfilled") {
        db.set({ tourism: tourismResult.value.map(mapApiTourismToDomain) });
      } else {
        console.error("Gagal memuat destinasi wisata dari API.", tourismResult.reason);
        toast.error("Destinasi wisata gagal dimuat dari server. Periksa koneksi API lalu muat ulang.");
      }

      if (umkmResult.status === "fulfilled") {
        db.set({ umkm: umkmResult.value.map(mapApiUmkmToDomain) });
      } else {
        console.error("Gagal memuat daftar UMKM dari API.", umkmResult.reason);
        toast.error("Data UMKM gagal dimuat dari server. Periksa koneksi API lalu muat ulang.");
      }

      if (productsResult.status === "fulfilled") {
        db.set({ products: productsResult.value.map(mapApiProductToDomain) });
      } else {
        console.error("Gagal memuat daftar produk UMKM dari API.", productsResult.reason);
        toast.error("Data produk UMKM gagal dimuat dari server. Periksa koneksi API lalu muat ulang.");
      }
    };

    void loadPublicData();
    window.addEventListener(VILLAGE_DATA_CHANGED_EVENT, loadPublicData);

    return () => {
      active = false;
      window.removeEventListener(VILLAGE_DATA_CHANGED_EVENT, loadPublicData);
    };
  }, []);

  return null;
}
