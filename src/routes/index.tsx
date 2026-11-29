import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { BannerCarousel, useBanners } from "@/components/maqamy/banner-carousel";
import { SiteFooter, SiteHeader } from "@/components/maqamy/site-chrome";
import { Button } from "@/components/ui/button";
import { SiteImg } from "@/components/maqamy/site-img";
import { useCart } from "@/lib/use-cart";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "MAQAMY — A Space for the Heart to Be Present" },
    { name: "description", content: "A Malaysian design house inspired by Ḥuḍūr al-Qalb, creating thoughtful furnishings and spaces for the presence of the heart." },
    { property: "og:title", content: "MAQAMY — A Space for the Heart to Be Present" },
    { property: "og:description", content: "Devotion cannot be designed, but its essence can be invited and nurtured through thoughtful spaces." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: IntroductionPage,
});

/** Remembered on the device once the opening screen has been shown. */
const INTRO_KEY = "maqamy-intro-seen";

function IntroductionPage() {
  const [opening, setOpening] = useState(true);
  const navigate = useNavigate();
  const tapCount = useRef(0);
  const tapTimer = useRef(0);
  const { itemCount, userEmail, signOut } = useCart();
  const { t } = useLang();
  const banners = useBanners();
  // The opening logo screen shows on a visitor's first visit only.
  useEffect(() => {
    let seen = false;
    try { seen = window.localStorage.getItem(INTRO_KEY) === "1"; window.localStorage.setItem(INTRO_KEY, "1"); } catch { /* storage unavailable */ }
    if (seen) { setOpening(false); return; }
    const timer = window.setTimeout(() => setOpening(false), 1800);
    return () => window.clearTimeout(timer);
  }, []);

  const handleLogoTap = () => {
    window.clearTimeout(tapTimer.current);
    tapCount.current += 1;
    if (tapCount.current === 3) {
      tapCount.current = 0;
      void navigate({ to: "/admin" });
      return;
    }
    tapTimer.current = window.setTimeout(() => { tapCount.current = 0; }, 900);
  };

  const intro = opening ? (
    <div className="maqamy-intro fixed left-0 top-0 z-50 flex h-svh w-full items-center justify-center bg-brand-forest text-brand-cream">
      <Button variant="ghost" size="sm" onClick={() => setOpening(false)} className="absolute right-5 top-5 text-brand-cream"><X /> {t("Skip", "Langkau")}</Button>
      <div className="text-center">
        <Button variant="ghost" className="h-auto p-2" aria-label="MAQAMY Living Concepts" onClick={handleLogoTap}><SiteImg slot="logo" alt="MAQAMY Living Concepts" className="mx-auto w-60 brightness-0 invert sm:w-80" /></Button>
        <div className="mx-auto mt-10 h-12 w-1 animate-spin-bar bg-brand-gold" aria-hidden="true" />
        <p className="type-label mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold-soft">{t("A place to return", "Tempat untuk kembali")}</p>
      </div>
    </div>
  ) : null;

  return (
    <main className="bg-brand-forest text-brand-cream">
      {intro}
      <div className="bg-brand-cream"><SiteHeader tone="dark" itemCount={itemCount} userEmail={userEmail} onSignOut={signOut} /></div>
      <BannerCarousel banners={banners} />
      <section className="maqamy-introduction relative overflow-hidden">
        <SiteImg slot="home" alt="A solitary tree in a quiet desert landscape" className="maqamy-landscape absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-brand-forest/45" />
        <div className="maqamy-introduction relative mx-auto flex max-w-7xl flex-col items-center justify-center px-5 py-10 text-center sm:px-8 lg:px-12 lg:py-14">
          <p className="type-label animate-fade-soft max-w-2xl text-[10px] font-semibold uppercase leading-5 text-brand-gold-soft">{t("Inspired by the understanding of Ḥuḍūr al-Qalb", "Diilhamkan oleh pemahaman tentang Ḥuḍūr al-Qalb")}</p>
          <h1 className="type-homeHeading maqamy-arrival mt-4 max-w-4xl text-balance font-display text-3xl font-light leading-[1.15] sm:text-4xl lg:text-5xl">{t("A Space for the Heart", "Ruang untuk Hati")}<br /><span className="italic text-brand-gold-soft">{t("to Be Present.", "Hadir.")}</span></h1>
          <div className="maqamy-arrival-late mt-6 flex w-full flex-col items-center gap-5 lg:mt-7">
            <p className="type-homeQuote max-w-md text-xs leading-6 text-brand-cream/90 sm:text-sm">{t("Devotion cannot be designed, but its essence can be invited and nurtured through thoughtful spaces.", "Pengabdian tidak boleh direka, namun intipatinya dapat diundang dan dipupuk melalui ruang yang dirancang dengan teliti.")}</p>
            <div className="mt-2 flex flex-col items-center gap-6 sm:flex-row sm:gap-14">
              {([
                { to: "/collections", label: t("Explore Collections", "Terokai Koleksi") },
                { to: "/story", label: t("Our Philosophy", "Falsafah Kami") },
              ] as const).map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="group inline-flex items-center gap-4 border-b border-brand-cream/60 pb-2 text-xs font-semibold uppercase tracking-[0.28em] text-brand-cream transition-colors hover:border-brand-gold-soft hover:text-brand-gold-soft sm:text-[13px]"
                >
                  {link.label}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" strokeWidth={1.5} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
