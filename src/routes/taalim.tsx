import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { SiteFooter, SiteHeader } from "@/components/maqamy/site-chrome";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/use-cart";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/taalim")({
  head: () => ({ meta: [
    { title: "Taalim — MAQAMY" },
    { name: "description", content: "Taalim by MAQAMY: a space for learning about prayer, presence and the home. Coming soon." },
    { property: "og:title", content: "Taalim — MAQAMY" },
    { property: "og:description", content: "A space for learning about prayer, presence and the home. Coming soon." },
  ] }),
  component: TaalimPage,
});

/** Taalim (learning) — placeholder until content is ready. */
function TaalimPage() {
  const { itemCount, userEmail, signOut } = useCart();
  const { t } = useLang();
  return (
    <main className="flex min-h-screen flex-col bg-brand-cream text-brand-forest">
      <SiteHeader tone="dark" itemCount={itemCount} userEmail={userEmail} onSignOut={signOut} />
      <section className="flex flex-1 items-center justify-center px-5 py-24 text-center sm:px-8 lg:py-32">
        <div className="maqamy-arrival mx-auto max-w-2xl">
          <p className="type-label text-[11px] font-semibold uppercase tracking-[0.35em] text-brand-gold">Taalim</p>
          <p lang="ar" dir="rtl" className="mt-6 font-display text-5xl leading-none text-brand-gold sm:text-6xl">تعليم</p>
          <h1 className="type-heading mt-8 font-display text-4xl font-light sm:text-5xl">
            <span className="italic">{t("Coming soon", "Akan datang")}</span>
          </h1>
          <div className="mx-auto mt-8 flex items-center justify-center gap-4 text-brand-gold" aria-hidden="true">
            <span className="h-px w-14 bg-current opacity-50" />
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1"><rect x="5" y="5" width="14" height="14" /><rect x="5" y="5" width="14" height="14" transform="rotate(45 12 12)" /></svg>
            <span className="h-px w-14 bg-current opacity-50" />
          </div>
          <p className="type-body mx-auto mt-8 max-w-md text-base leading-7 text-brand-forest/70">
            {t("A space for learning: reflections on prayer, presence and the home.", "Ruang untuk belajar: renungan tentang solat, kehadiran hati dan rumah.")}
          </p>
          <Button asChild variant="gold" size="lg" className="group mt-10 rounded-none">
            <Link to="/collections">{t("Explore Collections", "Terokai Koleksi")} <ArrowRight className="transition-transform group-hover:translate-x-1" /></Link>
          </Button>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
