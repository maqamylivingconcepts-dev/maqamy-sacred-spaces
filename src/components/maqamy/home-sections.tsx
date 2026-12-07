import { Link } from "@tanstack/react-router";
import { ArrowRight, CreditCard, Gem, Hammer, LayoutGrid, MapPin, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { SiteImg } from "@/components/maqamy/site-img";
import { supabase } from "@/integrations/supabase/client";
import { useLang, msCollections } from "@/lib/i18n";
import { collections, formatRM } from "@/lib/maqamy-products";

/** Lowest live price per collection code, falling back to the built-in package prices. */
function useFromPrices() {
  const fallback = Object.fromEntries(collections.map((c) => [c.name, Math.min(...c.packages.map((p) => p.price))]));
  const [prices, setPrices] = useState<Record<string, number>>(fallback);
  useEffect(() => {
    void supabase.from("products").select("collection, price").eq("active", true).then(({ data }) => {
      if (!data?.length) return;
      const next = { ...fallback };
      for (const c of collections) {
        const live = data.filter((p) => p.collection === c.name).map((p) => p.price);
        if (live.length) next[c.name] = Math.min(...live);
      }
      setPrices(next);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return prices;
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="type-label text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-gold">{children}</p>;
}

/** Home page: the two collections, how buying works, and why MAQAMY. */
export function HomeSections() {
  const { t, lang } = useLang();
  const prices = useFromPrices();

  const steps = [
    { icon: LayoutGrid, title: t("Choose your collection", "Pilih koleksi anda"), text: t("Niizam or Zahraa, in the edition that suits your space.", "Niizam atau Zahraa, dalam edisi yang sesuai dengan ruang anda.") },
    { icon: CreditCard, title: t("Pay securely", "Bayar dengan selamat"), text: t("Check out online; you receive your order number straight away.", "Bayar dalam talian; anda terus menerima nombor pesanan.") },
    { icon: Hammer, title: t("We prepare, deliver & install", "Kami sediakan, hantar & pasang"), text: t("Our team crafts your prayer space and sets it up in your home.", "Pasukan kami menghasilkan ruang solat anda dan memasangnya di rumah anda.") },
  ];
  const reasons = [
    { icon: MapPin, title: t("Made in Malaysia", "Dibuat di Malaysia"), text: t("Designed and crafted here, for homes everywhere.", "Direka dan dihasilkan di sini, untuk rumah di mana-mana.") },
    { icon: Gem, title: t("Complete & considered", "Lengkap & teliti"), text: t("Mihrab, rug, side table and finishing pieces, designed as one.", "Mihrab, sejadah, meja sisi dan kemasan, direka sebagai satu.") },
    { icon: Sparkles, title: t("Ḥuḍūr al-Qalb", "Ḥuḍūr al-Qalb"), text: t("Every detail made to bring the heart into presence.", "Setiap perincian dibuat untuk menghadirkan hati.") },
  ];

  return (
    <div className="bg-brand-cream text-brand-forest">
      {/* The collections */}
      <section className="px-5 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <Eyebrow>{t("The collections", "Koleksi")}</Eyebrow>
            <h2 className="type-heading mt-4 font-display text-3xl font-light italic sm:text-4xl">{t("Order and Radiance", "Keteraturan dan Sinar")}</h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {collections.map((c) => {
              const ms = lang === "ms" ? msCollections[c.name] : undefined;
              return (
                <Link key={c.name} to="/collections" className="group block border border-brand-gold/25 bg-card shadow-[0_14px_40px_-30px_rgb(0_0_0/0.35)] transition-transform duration-500 hover:-translate-y-1">
                  <div className="aspect-[4/3] overflow-hidden bg-brand-mist">
                    <SiteImg slot={c.name === "Noor" ? "noor" : "janna"} alt={c.imageAlt} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  </div>
                  <div className="flex items-end justify-between gap-4 p-6">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-brand-gold">{ms?.subtitle ?? c.subtitle}</p>
                      <h3 className="type-productCard mt-2 font-display text-3xl font-light">{c.displayName}</h3>
                      <p className="mt-2 text-sm text-brand-forest/70">{t("From", "Dari")} <span className="type-price font-semibold text-brand-forest">{formatRM(prices[c.name] ?? 0)}</span></p>
                    </div>
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-forest group-hover:text-brand-gold">{t("View", "Lihat")} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-brand-mist px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <Eyebrow>{t("How it works", "Cara ia berfungsi")}</Eyebrow>
            <h2 className="type-heading mt-4 font-display text-3xl font-light sm:text-4xl">{t("Three simple steps", "Tiga langkah mudah")}</h2>
          </div>
          <ol className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
            {steps.map((s, i) => (
              <li key={s.title} className="relative flex flex-col items-center text-center">
                <span className="flex size-14 items-center justify-center rounded-full border border-brand-gold/40 bg-brand-cream text-brand-gold"><s.icon className="size-6" /></span>
                <span className="mt-4 font-display text-lg italic text-brand-gold">{i + 1}</span>
                <h3 className="type-heading mt-1 font-display text-xl">{s.title}</h3>
                <p className="type-body mt-2 max-w-64 text-sm leading-6 text-brand-forest/70">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Why MAQAMY */}
      <section className="px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <Eyebrow>{t("Why MAQAMY", "Mengapa MAQAMY")}</Eyebrow>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {reasons.map((r) => (
              <div key={r.title} className="border-t-2 border-brand-gold bg-card p-6">
                <r.icon className="size-6 text-brand-gold" />
                <h3 className="type-heading mt-4 font-display text-xl">{r.title}</h3>
                <p className="type-body mt-2 text-sm leading-6 text-brand-forest/70">{r.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link to="/collections" className="inline-flex items-center gap-3 bg-brand-gold px-8 py-4 text-sm font-semibold text-brand-forest hover:brightness-105">{t("Explore Collections", "Terokai Koleksi")} <ArrowRight className="size-4" /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
