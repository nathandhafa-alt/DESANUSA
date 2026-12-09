import type { ReactNode } from "react";
import { FlyingBirds } from "@/components/common/FlyingBirds";
import { Footer } from "@/components/navigation/Footer";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MobileBottomNav } from "@/components/navigation/MobileBottomNavbar";
import { cn } from "@/lib/utils";

/** Light editorial shell for the public platform. `overlay` = page starts with a full-bleed hero. */
export function MainLayout({ children, overlay = false }: { children: ReactNode; overlay?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <FlyingBirds />
      <MainNavbar overlay={overlay} />
      <main className={cn("relative z-10 flex-1 pb-20 xl:pb-0", !overlay && "pt-18")}>{children}</main>
      <div className="relative z-10">
        <Footer />
      </div>
      <MobileBottomNav overlay={overlay} />
    </div>
  );
}