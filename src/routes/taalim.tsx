import { createFileRoute } from "@tanstack/react-router";

import { SiteFooter, SiteHeader } from "@/components/maqamy/site-chrome";
import { useCart } from "@/lib/use-cart";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/taalim")({
  head: () => ({ meta: [
    { title: "Taalim — MAQAMY" },
    { name: "description", content: "Taalim by MAQAMY: our mission and commitment to contribute to education. Coming soon." },
    { property: "og:title", content: "Taalim — MAQAMY" },
    { property: "og:description", content: "Our mission and commitment to contribute to education. Coming soon." },
  ] }),
  component: TaalimPage,
});

/** Taalim (learning) — placeholder until content is ready. */
function TaalimPage() {
  const { itemCount, userEmail, signOut } = useCart();
  const { t } = useLang();
  const commitments = [
    {
      title: t("Supporting places of learning", "Menyokong tempat pembelajaran"),
      body: t("We aim to support madrasah, tahfiz and community classes, so that the spaces where knowledge is passed on are cared for and dignified.", "Kami berhasrat menyokong madrasah, tahfiz dan kelas komuniti, agar ruang di mana ilmu disampaikan dijaga dan dimuliakan."),
    },
    {
      title: t("Sharing knowledge openly", "Berkongsi ilmu secara terbuka"),
      body: t("Through Taalim we will share simple, sincere guidance on prayer, the adab of the prayer space, and the heritage of Islamic art and design.", "Melalui Taalim kami akan berkongsi panduan yang ringkas dan ikhlas tentang solat, adab ruang solat, serta warisan seni dan reka bentuk Islam."),
    },
    {
      title: t("Nurturing the next generation", "Memupuk generasi akan datang"),
      body: t("We hope to encourage young people to learn, create and carry forward a craft rooted in faith and identity.", "Kami berharap dapat menggalakkan anak muda untuk belajar, berkarya dan meneruskan kemahiran yang berakar pada iman dan jati diri."),
    },
  ];

  return (
    <main className="flex min-h-screen flex-col bg-brand-cream text-brand-forest">
      <SiteHeader tone="dark" itemCount={itemCount} userEmail={userEmail} onSignOut={signOut} />

      <section className="px-5 pb-16 pt-20 text-center sm:px-8 lg:pb-20 lg:pt-28">
        <div className="maqamy-arrival mx-auto max-w-2xl">
          <p className="type-label text-[11px] font-semibold uppercase tracking-[0.35em] text-brand-gold">Taalim</p>
          <p lang="ar" dir="rtl" className="mt-6 font-display text-5xl leading-none text-brand-gold sm:text-6xl">تعليم</p>
          <h1 className="type-heading mt-8 font-display text-4xl font-light sm:text-5xl">
            <span className="italic">{t("Knowledge that gives back", "Ilmu yang memberi kembali")}</span>
          </h1>
          <div className="mx-auto mt-8 flex items-center justify-center gap-4 text-brand-gold" aria-hidden="true">
            <span className="h-px w-14 bg-current opacity-50" />
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1"><rect x="5" y="5" width="14" height="14" /><rect x="5" y="5" width="14" height="14" transform="rotate(45 12 12)" /></svg>
            <span className="h-px w-14 bg-current opacity-50" />
          </div>
          <p className="type-body mx-auto mt-8 max-w-xl text-base leading-8 text-brand-forest/75 sm:text-lg">
            {t("Our mission is to give back through education. Through Taalim, MAQAMY is committed to supporting learning that nurtures knowledge, faith and character for the next generation.", "Misi kami adalah untuk memberi kembali melalui pendidikan. Melalui Taalim, MAQAMY komited menyokong pembelajaran yang memupuk ilmu, iman dan akhlak untuk generasi akan datang.")}
          </p>
          <p className="type-body mx-auto mt-5 max-w-xl text-base leading-8 text-brand-forest/75 sm:text-lg">
            {t("We believe a place of prayer and a place of learning share the same purpose: to bring the heart into presence. As MAQAMY grows, we want part of that growth to return to those who teach and those who learn.", "Kami percaya ruang solat dan ruang pembelajaran berkongsi tujuan yang sama: menghadirkan hati. Seiring perkembangan MAQAMY, kami mahu sebahagian daripadanya kembali kepada mereka yang mengajar dan yang belajar.")}
          </p>
        </div>
      </section>

      <section className="bg-brand-forest px-5 py-16 text-center text-brand-cream sm:px-8 lg:py-20">
        <p lang="ar" dir="rtl" className="font-display text-3xl leading-relaxed text-brand-gold-soft sm:text-4xl">اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ</p>
        <p className="mt-4 font-display text-xl italic text-brand-cream/85">{t("“Read in the name of your Lord who created.”", "“Bacalah dengan nama Tuhanmu yang menciptakan.”")}</p>
        <p className="mt-2 text-[11px] uppercase tracking-[0.3em] text-brand-gold-soft">{t("Al-ʿAlaq 96:1", "Al-ʿAlaq 96:1")}</p>
      </section>

      <section className="px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-gold">{t("Our commitment", "Komitmen kami")}</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {commitments.map((c, i) => (
              <article key={c.title} className="border-t-2 border-brand-gold bg-card p-7">
                <p className="font-display text-3xl italic text-brand-gold">{["I", "II", "III"][i]}</p>
                <h2 className="type-heading mt-4 font-display text-2xl font-light">{c.title}</h2>
                <p className="type-body mt-3 text-sm leading-7 text-brand-forest/75">{c.body}</p>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-14 max-w-lg text-center font-display text-lg italic text-brand-forest/70">
            {t("Taalim programmes are coming soon. In shā’ Allāh, we will share how you can be part of it.", "Program Taalim akan datang. Insya-Allah, kami akan berkongsi bagaimana anda boleh menyertainya.")}
          </p>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
