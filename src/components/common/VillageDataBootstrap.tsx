import { useEffect } from "react";
import { toast } from "sonner";
import { desanusaService } from "@/services/desanusaService";
import { db } from "@/services/store";
import {
  mapApiVillageToDomain,
  VILLAGE_DATA_CHANGED_EVENT,
} from "@/services/villageData";

export function VillageDataBootstrap() {
  useEffect(() => {
    let active = true;
    let requestId = 0;

    const loadVillages = async () => {
      const currentRequestId = ++requestId;
      try {
        const apiVillages = await desanusaService.getVillages();
        if (active && currentRequestId === requestId) {
          db.set({ villages: apiVillages.map(mapApiVillageToDomain) });
        }
      } catch (error) {
        console.error("Gagal memuat daftar desa dari API.", error);
        if (active && currentRequestId === requestId) {
          toast.error("Data desa gagal dimuat dari server. Periksa koneksi API lalu muat ulang.");
        }
      }
    };

    void loadVillages();
    window.addEventListener(VILLAGE_DATA_CHANGED_EVENT, loadVillages);

    return () => {
      active = false;
      window.removeEventListener(VILLAGE_DATA_CHANGED_EVENT, loadVillages);
    };
  }, []);

  return null;
}
