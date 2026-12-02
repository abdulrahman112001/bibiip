import "server-only";
import { getContent } from "./getContent";
import { hasText, sanitizeHtml } from "./sanitizeHtml";

export type LegalHtml = { ar: string | null; en: string | null };
export type LegalApp = "customer" | "driver";

const API_BASE = (process.env.DASHBOARD_API_URL || "https://api.bibiip.online/api").replace(/\/+$/, "");

/**
 * الخصوصية والشروط من داشبورد التطبيق (نفس النص اللي في التطبيقين وفي صفحة جوجل بلاي).
 * app=customer (الافتراضي) أو driver. لو الداشبورد مش متاح أو النص فاضي بنرجع null
 * والصفحة تعرض النص الاحتياطي اللي في content.ts، فالموقع ما يقفش.
 */
export async function getLegal(kind: "privacy" | "terms", app: LegalApp): Promise<LegalHtml | null> {
  try {
    const res = await fetch(`${API_BASE}/legal?app=${app}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: Record<string, LegalHtml | undefined> };
    const doc = json.data?.[kind];
    if (!doc || (!doc.ar && !doc.en)) return null;
    return { ar: doc.ar || null, en: doc.en || null };
  } catch (err) {
    console.error(`[getLegal] فشل جلب "${kind}" من الداشبورد:`, err);
    return null;
  }
}

/** ?app=driver بس بيفتح نسخة الكابتن، أي قيمة تانية = العميل */
export function legalAppFrom(value: string | string[] | undefined): LegalApp {
  return (Array.isArray(value) ? value[0] : value) === "driver" ? "driver" : "customer";
}

/**
 * النص اللي الصفحة العامة تعرضه، بالترتيب:
 *  1) نص أدمن الموقع (نسخة العميل أو الكابتن) لو متكتب
 *  2) نص داشبورد التطبيق
 *  3) null: الصفحة تعرض الأقسام الثابتة القديمة
 * وكله بيتنضّف قبل العرض.
 */
export async function resolveLegal(kind: "privacy" | "terms", app: LegalApp): Promise<LegalHtml | null> {
  const page = await getContent(kind);
  const own = app === "driver" ? page.driver : page.customer;
  if (hasText(own?.ar) || hasText(own?.en)) {
    return {
      ar: hasText(own?.ar) ? sanitizeHtml(own?.ar) : null,
      en: hasText(own?.en) ? sanitizeHtml(own?.en) : null,
    };
  }
  return getLegal(kind, app);
}
