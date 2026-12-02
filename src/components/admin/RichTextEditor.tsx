"use client";

import { useEffect, useRef } from "react";

/**
 * محرر النصوص المنسّقة بتاع الأدمن: نفس CKEditor 4 اللي في داشبورد التطبيق (نفس النسخة والأزرار)،
 * بيتحمّل من CDN مرة واحدة. القيمة HTML، وبتتنضّف في الصفحة العامة قبل العرض.
 */
const CKEDITOR_SRC = "https://cdn.ckeditor.com/4.16.2/standard/ckeditor.js";

type CKInstance = {
  setData: (html: string, opts?: { callback?: () => void }) => void;
  getData: () => string;
  on: (event: string, cb: () => void) => void;
  destroy: (noUpdate?: boolean) => void;
};
type CKGlobal = { replace: (el: HTMLElement, cfg: Record<string, unknown>) => CKInstance };

let loader: Promise<CKGlobal> | null = null;
function loadCk(): Promise<CKGlobal> {
  const w = window as unknown as { CKEDITOR?: CKGlobal };
  if (w.CKEDITOR) return Promise.resolve(w.CKEDITOR);
  if (!loader) {
    loader = new Promise<CKGlobal>((resolve, reject) => {
      const s = document.createElement("script");
      s.src = CKEDITOR_SRC;
      s.async = true;
      s.onload = () => (w.CKEDITOR ? resolve(w.CKEDITOR) : reject(new Error("CKEditor missing")));
      s.onerror = () => {
        loader = null;
        reject(new Error("CKEditor failed to load"));
      };
      document.head.appendChild(s);
    });
  }
  return loader;
}

export default function RichTextEditor({
  value,
  onChange,
  lang,
}: {
  value: string;
  onChange: (html: string) => void;
  lang: "ar" | "en";
}) {
  const host = useRef<HTMLTextAreaElement>(null);
  const editor = useRef<CKInstance | null>(null);
  const latest = useRef(value);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let cancelled = false;
    loadCk()
      .then((CK) => {
        if (cancelled || !host.current) return;
        const ed = CK.replace(host.current, {
          language: lang === "ar" ? "ar" : "en",
          contentsLangDirection: lang === "ar" ? "rtl" : "ltr",
          height: 300,
          removePlugins: "elementspath",
          toolbar: [
            { name: "basicstyles", items: ["Bold", "Italic", "Underline", "Strike"] },
            { name: "paragraph", items: ["NumberedList", "BulletedList", "Blockquote"] },
            { name: "links", items: ["Link", "Unlink"] },
            { name: "tools", items: ["Maximize"] },
            "/",
            { name: "styles", items: ["Format", "FontSize"] },
            { name: "document", items: ["Source"] },
          ],
        });
        editor.current = ed;
        ed.setData(latest.current);
        const push = () => {
          const html = ed.getData();
          latest.current = html;
          onChangeRef.current(html);
        };
        ed.on("change", push);
        ed.on("blur", push);
      })
      .catch(() => {
        /* لو الـ CDN مش متاح بنفضل على الـ textarea العادي */
      });
    return () => {
      cancelled = true;
      try {
        editor.current?.destroy(true);
      } catch {
        /* المحرر اتشال أصلاً */
      }
      editor.current = null;
    };
  }, [lang]);

  // لو القيمة اتغيّرت من برّه (مش من المحرر نفسه) نحدّث المحتوى
  useEffect(() => {
    if (value !== latest.current && editor.current) {
      latest.current = value;
      editor.current.setData(value);
    }
  }, [value]);

  return (
    <textarea
      ref={host}
      dir={lang === "ar" ? "rtl" : "ltr"}
      defaultValue={value}
      onChange={(e) => {
        // الـ textarea العادي (لو المحرر ما اتحملش)
        latest.current = e.target.value;
        onChangeRef.current(e.target.value);
      }}
      rows={10}
      className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-slate-900"
    />
  );
}
