import { getContent } from "@/lib/getContent";
import type { LegalHtml } from "@/lib/getLegal";
import InfoPageView from "./InfoPageView";

export type InfoPageKey = "about" | "aboutBibiip" | "deleteAccount" | "terms" | "privacy" | "replacementPolicy";

export default async function InfoPage({
  pageKey,
  legal,
}: {
  pageKey: InfoPageKey;
  /** نص الداشبورد (HTML). لو موجود بيتعرض بدل الأقسام الثابتة */
  legal?: LegalHtml | null;
}) {
  const [page, about, terms, privacy, replacementPolicy, deleteAccount, brand, navData, footer, seo] = await Promise.all([
    getContent(pageKey),
    getContent("about"),
    getContent("terms"),
    getContent("privacy"),
    getContent("replacementPolicy"),
    getContent("deleteAccount"),
    getContent("brand"),
    getContent("nav"),
    getContent("footer"),
    getContent("seo"),
  ]);

  return (
    <InfoPageView
      page={page}
      legal={legal ?? null}
      brand={brand}
      navData={navData}
      footer={footer}
      seo={seo}
      pages={{ about, terms, privacy, replacementPolicy, deleteAccount }}
    />
  );
}
