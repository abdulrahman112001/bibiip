/**
 * تنضيف HTML المحرر قبل ما يتعرض في الصفحات العامة (نفس منطق cleanHtml في داشبورد التطبيق):
 * بس الوسوم الآمنة، من غير script/style ولا أي خصائص (onclick...) ما عدا href في <a>،
 * والروابط http/https/mailto/tel أو داخلية بس.
 */
const ALLOWED = new Set([
  "p", "br", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li",
  "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "a", "span", "div",
]);

function escapeAttr(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function sanitizeHtml(input: string | null | undefined): string {
  let html = String(input ?? "");
  html = html.replace(/<(script|style|iframe|object|embed)\b[\s\S]*?<\/\1\s*>/gi, "");
  html = html.replace(/<!--[\s\S]*?-->/g, "");
  html = html.replace(/<(\/?)([a-z][a-z0-9]*)\b([^>]*)>/gi, (_all, close: string, rawTag: string, attrs: string) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED.has(tag)) return "";
    if (close || tag !== "a") return `<${close}${tag}>`;
    const m = attrs.match(/href\s*=\s*(["'])([\s\S]*?)\1/i);
    const href = m?.[2]?.trim() ?? "";
    if (href && /^(https?:|mailto:|tel:|\/)/i.test(href)) {
      return `<a href="${escapeAttr(href)}" rel="noopener noreferrer" target="_blank">`;
    }
    return "<a>";
  });
  // وسوم مفتوحة بدون إغلاق أو رموز < فاضلة بعد التنضيف
  html = html.replace(/<(?![a-z/])/gi, "&lt;");
  return html.trim();
}

/** فيه نص فعلي (مش وسوم فاضية زي <p>&nbsp;</p>)؟ */
export function hasText(html: string | null | undefined): boolean {
  return String(html ?? "").replace(/<[^>]*>/g, "").replace(/&nbsp;|\s/g, "").length > 0;
}
