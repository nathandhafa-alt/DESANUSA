import { useEffect } from "react";
import { toast } from "sonner";
import { desanusaService, type ApiTourism } from "@/services/desanusaService";
import { db } from "@/services/store";
import {
  mapApiTourismToDomain,
  mapApiVillageToDomain,
  VILLAGE_DATA_CHANGED_EVENT,
} from "@/services/villageData";

export function VillageDataBootstrap() {
  useEffect(() => {
    let active = true;
    let requestId = 0;

    const loadPublicData = async () => {
      const currentRequestId = ++requestId;
      const [villagesResult, tourismResult] = await Promise.allSettled([
        desanusaService.getVillages(),
        desanusaService.getTourism<ApiTourism>(),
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
