import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { getContent } from "@/lib/getContent";
import { hasText, sanitizeHtml } from "@/lib/sanitizeHtml";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getContent("aboutBibiip");
  return {
    title: `${page.title.ar} | بيب بيب`,
    description: page.description.ar,
  };
}

// "عن بيب بيب" (رابط الفوتر): صفحة مستقلة عن /about (من نحن). المحتوى الحر من الأدمن بمحرر النصوص،
// ولو فاضي بتتعرض الأقسام الافتراضية
export default async function Page() {
  const page = await getContent("aboutBibiip");
  const hasBody = hasText(page.body?.ar) || hasText(page.body?.en);
  const legal = hasBody
    ? {
        ar: hasText(page.body?.ar) ? sanitizeHtml(page.body?.ar) : null,
        en: hasText(page.body?.en) ? sanitizeHtml(page.body?.en) : null,
      }
    : null;
  return <InfoPage pageKey="aboutBibiip" legal={legal} />;
}
