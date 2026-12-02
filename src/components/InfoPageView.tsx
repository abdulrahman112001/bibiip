"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useLang } from "@/lib/i18n";
import type { LegalPageContent } from "@/lib/content";
import type { LegalHtml } from "@/lib/getLegal";

type Props = {
  page: LegalPageContent;
  /** نص الداشبورد (HTML منضّف من السيرفر). لو موجود بيحل محل الأقسام الثابتة */
  legal?: LegalHtml | null;
  brand: typeof import("@/lib/content").brand;
  navData: typeof import("@/lib/content").nav;
  footer: typeof import("@/lib/content").footer;
  seo: typeof import("@/lib/content").seo;
  pages: Record<
    "about" | "terms" | "privacy" | "replacementPolicy" | "deleteAccount",
    Pick<LegalPageContent, "eyebrow" | "sections" | "hideInFooter">
  >;
};

export default function InfoPageView({ page, legal, brand, navData, footer, seo, pages }: Props) {
  const { t, lang } = useLang();
  // لغة الزائر الأول، ولو الداشبورد فيه نسخة لغة واحدة بس بنعرضها بدل ما الصفحة تفضل فاضية
  const legalHtml = legal ? legal[lang] || legal[lang === "ar" ? "en" : "ar"] : null;

  return (
    <>
      <Header brand={brand} navData={navData} />
      <main className="flex-1 pt-28 pb-20">
        <section className="mx-auto max-w-4xl px-6">
          <div className="mb-6 inline-flex items-center rounded-full border border-brand-yellow/60 bg-brand-yellow-soft px-3 py-1 text-xs font-bold tracking-[0.18em] text-brand-ink">
            {t(page.eyebrow)}
          </div>

          <h1 id="top" className="scroll-mt-28 max-w-3xl text-4xl font-black leading-tight text-brand-ink md:text-5xl">
            {t(page.title)}
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-8 text-text-muted">
            {t(page.description)}
          </p>

          <div className="mt-12 space-y-8">
            {legalHtml ? (
              <article
                id="section-1"
                className="scroll-mt-28 rounded-[28px] border border-border bg-white p-6 text-base leading-8 text-text-muted shadow-[0_20px_60px_-35px_rgba(83,40,19,0.28)] md:p-8 [&_a]:font-semibold [&_a]:text-brand-ink [&_a]:underline [&_blockquote]:border-s-4 [&_blockquote]:border-brand-yellow [&_blockquote]:ps-4 [&_h1]:mt-6 [&_h1]:text-2xl [&_h1]:font-extrabold [&_h1]:text-brand-ink [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-brand-ink [&_h3]:mt-5 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-brand-ink [&_li]:my-1 [&_ol]:list-decimal [&_ol]:ps-6 [&_p]:my-3 [&_ul]:list-disc [&_ul]:ps-6"
                dangerouslySetInnerHTML={{ __html: legalHtml }}
              />
            ) : null}
            {legalHtml ? null : (page.sections ?? []).map((section, index) => (
              <article
                key={`${section.title.ar}-${index}`}
                id={`section-${index + 1}`}
                className="scroll-mt-28 rounded-[28px] border border-border bg-white p-6 shadow-[0_20px_60px_-35px_rgba(83,40,19,0.28)] md:p-8"
              >
                <h2 className="text-2xl font-extrabold text-brand-ink">{t(section.title)}</h2>
                <div className="mt-4 space-y-4 text-base leading-8 text-text-muted">
                  {section.body.map((paragraph, paragraphIndex) => (
                    <p key={paragraphIndex}>{t(paragraph)}</p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <Footer brand={brand} data={footer} seo={seo} pages={pages} />
    </>
  );
}
