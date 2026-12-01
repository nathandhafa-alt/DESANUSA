import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { Breadcrumb, type Crumb } from "./Breadcrumb";
import { Photo } from "./Photo";
import { cn } from "@/lib/utils";

/**
 * HeroSection for inner pages.
 * - With `image`: photo banner with the title on top (works in both themes).
 * - Without: quiet editorial header.
 */
export function PageHero({
  eyebrow, title, description, image, crumbs, children, tall,
}: { eyebrow?: string; title: string; description?: string; image?: string; crumbs?: Crumb[]; children?: ReactNode; tall?: boolean }) {
  if (!image) {
    return (
      <section className="container-page pb-10 pt-12 md:pt-16">
        {crumbs && <div className="mb-6"><Breadcrumb items={crumbs} /></div>}
        {eyebrow && <p className="eyebrow mb-4 text-gold">{eyebrow}</p>}
        <h1 className="display max-w-4xl text-5xl text-foreground md:text-6xl lg:text-7xl">{title}</h1>
        {description && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{description}</p>}
        {children && <div className="mt-8">{children}</div>}
      </section>
    );
  }
  return (
    <section className={cn("relative flex items-end overflow-hidden", tall ? "min-h-[78vh]" : "min-h-[58vh]")}>
      <motion.div className="absolute inset-0" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: "easeOut" }}>
        <Photo src={image} alt="" eager />
      </motion.div>
      <div className="scrim-fade-bg absolute inset-0" />
      <div className="container-page relative pb-12 pt-36 md:pb-16">
        {crumbs && <div className="mb-6"><Breadcrumb items={crumbs} /></div>}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15 }}>
          {eyebrow && <p className="eyebrow mb-4 text-gold">{eyebrow}</p>}
          <h1 className="display max-w-5xl text-5xl text-foreground md:text-7xl lg:text-8xl">{title}</h1>
          {description && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{description}</p>}
          {children && <div className="mt-8">{children}</div>}
        </motion.div>
      </div>
    </section>
  );
}
