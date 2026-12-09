import { Link } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { FlyingBirds } from "@/components/common/FlyingBirds";
import { EmptyState } from "@/components/common/States";
import { Footer } from "@/components/navigation/Footer";
import { MobileBottomNav } from "@/components/navigation/MobileBottomNavbar";
import { VillageNavbar } from "@/components/navigation/VillageNavbar";
import { Button } from "@/components/ui/button";
import type { Village } from "@/types";

/**
 * Dark cinematic shell shared by every village portal. The `village-theme` class swaps the
 * semantic tokens; it is also set on <html> so dialogs rendered in portals match.
 */
export function VillageLayout({
  village,
  children,
}: {
  village: Village | undefined;
  children: ReactNode;
}) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("village-theme", "dark");
    return () => root.classList.remove("village-theme", "dark");
  }, []);

  return (
    <div className="village-theme dark flex min-h-screen flex-col bg-background text-foreground">
      {village ? (
        <>
          <FlyingBirds />
          <VillageNavbar village={village} />
          <main className="relative z-10 flex-1 pb-20 xl:pb-0">{children}</main>
          <div className="relative z-10 pb-20 xl:pb-0">
            <Footer village={village} />
          </div>
          <MobileBottomNav overlay />
        </>
      ) : (
        <main className="container-page flex flex-1 items-center justify-center py-32">
          <EmptyState
            title="Desa tidak ditemukan"
            description="Portal desa yang Anda tuju belum terdaftar di DESANUSA."
            action={
              <Button asChild variant="gold">
                <Link to="/desa">Lihat direktori desa</Link>
              </Button>
            }
          />
        </main>
      )}
    </div>
  );
}
