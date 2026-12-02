/**
 * وصف شكل كل سكشن (مش القيم نفسها) - بيستخدمه محرّك الفورم العام في لوحة
 * التحكم عشان يعرف يرسم إيه لكل حقل، من غير ما نكتب فورم مخصص لكل سكشن
 * لوحده. أي سكشن جديد نضيفه في content.ts، بنضيفله وصف هنا بس وخلاص.
 */

import type { L as Bilingual } from "./i18n";

export type HelpLink = { label: string; url: string };

export type Field =
  | { kind: "bilingual"; label: string; multiline?: boolean }
  /** نص منسّق (HTML) بمحرر زي محرر داشبورد التطبيق، عربي وإنجليزي */
  | { kind: "richtext"; label: string; hint?: string }
  | { kind: "text"; label: string; helpLink?: HelpLink }
  | { kind: "link"; label: string }
  | { kind: "number"; label: string }
  | { kind: "boolean"; label: string }
  | { kind: "image"; label: string }
  | { kind: "video"; label: string }
  | { kind: "object"; label: string; fields: FieldMap }
  | { kind: "array"; label: string; of: ArrayItemSchema };

export type ArrayItemSchema =
  | { kind: "bilingual" }
  | { kind: "text" }
  | { kind: "object"; fields: FieldMap; titleField?: string };

export type FieldMap = Record<string, Field>;

const L = (label: string, multiline = false): Field => ({ kind: "bilingual", label, multiline });
const T = (label: string, helpLink?: HelpLink): Field => ({ kind: "text", label, helpLink });
/** بدل ما الأدمن يكتب الرابط بنفسه، بيختاره من قائمة أقسام وصفحات الموقع الفعلية */
const LINK = (label: string): Field => ({ kind: "link", label });
const N = (label: string): Field => ({ kind: "number", label });
const B = (label: string): Field => ({ kind: "boolean", label });
const IMG = (label: string): Field => ({ kind: "image", label });
const VID = (label: string): Field => ({ kind: "video", label });

const RT = (label: string, hint?: string): Field => ({ kind: "richtext", label, hint });
/** اختيار "إخفاء من الفوتر": الافتراضي (فاضي/false) = ظاهرة، فالصفحات القديمة تفضل ظاهرة. الصفحة نفسها بتفضل شغالة بالرابط */
const HIDE_IN_FOOTER = B("إخفاء الصفحة من الفوتر (الصفحة نفسها بتفضل شغالة بالرابط)");

/**
 * الشروط والخصوصية: نفس نظام داشبورد التطبيق: نص واحد بمحرر لكل لغة، ونسخة للعميل ونسخة للكابتن
 * (الموقع: /terms و/privacy للعميل، و?app=driver للكابتن). لو النسخة فاضية الموقع بيعرض نص داشبورد
 * التطبيق تلقائياً، ولو الداشبورد مش متاح بيعرض الأقسام القديمة المخزّنة (sections) كاحتياطي.
 */
const legalTextPageSchema: FieldMap = {
  hideInFooter: HIDE_IN_FOOTER,
  eyebrow: L("الشارة الصغيرة"),
  title: L("العنوان الرئيسي", true),
  description: L("الوصف", true),
  customer: RT("نص تطبيق العميل (رابط الموقع العادي)", "لو سيبته فاضي، الموقع بيعرض نص داشبورد التطبيق للعميل تلقائياً."),
  driver: RT("نص تطبيق الكابتن (الرابط ?app=driver)", "لو سيبته فاضي، الموقع بيعرض نص داشبورد التطبيق للكابتن تلقائياً."),
};

/** صفحة "عن بيب بيب": محتوى حر بمحرر النصوص، عربي وإنجليزي */
const aboutBibiipSchema: FieldMap = {
  hideInFooter: HIDE_IN_FOOTER,
  eyebrow: L("الشارة الصغيرة"),
  title: L("العنوان الرئيسي", true),
  description: L("الوصف", true),
  body: RT("محتوى الصفحة", "اكتب محتوى الصفحة هنا (عناوين، فقرات، قوايم، روابط). لو سيبته فاضي بتتعرض الأقسام الافتراضية."),
};

const legalPageSchema: FieldMap = {
  hideInFooter: HIDE_IN_FOOTER,
  eyebrow: L("الشارة الصغيرة"),
  title: L("العنوان الرئيسي", true),
  description: L("الوصف", true),
  sections: {
    kind: "array",
    label: "أقسام المحتوى",
    of: {
      kind: "object",
      titleField: "title",
      fields: {
        title: L("عنوان القسم"),
        body: {
          kind: "array",
          label: "الفقرات",
          of: { kind: "bilingual" },
        },
      },
    },
  },
};

export const contentSchemas: Record<string, FieldMap> = {
  brand: {
    name: L("اسم البراند"),
    tagline: L("الشعار الترويجي (Tagline)"),
    logo: IMG("اللوجو (يظهر في الهيدر والفوتر)"),
    adminLogo: IMG("لوجو لوحة التحكم (القايمة الجانبية في الأدمن). سيبه فاضي عشان يظهر الحرف ب الافتراضي"),
  },

  nav: {
    links: {
      kind: "array",
      label: "روابط القائمة",
      of: {
        kind: "object",
        titleField: "href",
        fields: { href: LINK("وجهة الرابط"), label: L("النص") },
      },
    },
    cta: L("زرار التحميل في الهيدر"),
  },

  hero: {
    eyebrow: L("الشارة الصغيرة فوق العنوان"),
    title: L("العنوان الرئيسي"),
    subtitle: L("الوصف", true),
    ctaPrimary: L("زرار أساسي"),
    ctaSecondary: L("زرار ثانوي"),
    video: VID("فيديو الهيرو (الخلفية المتحركة فوق الصفحة)"),
    stats: {
      kind: "array",
      label: "الإحصائيات (تحت الأزرار)",
      of: {
        kind: "object",
        titleField: "value",
        fields: { value: T("الرقم"), label: L("الوصف") },
      },
    },
  },

  ourStory: {
    eyebrow: L("الشارة الصغيرة"),
    manifesto: L("النص الرئيسي (قصتنا)", true),
    photos: {
      kind: "array",
      label: "الصور المتبعترة",
      of: {
        kind: "object",
        titleField: "src",
        fields: {
          src: IMG("الصورة"),
          left: T("المسافة من اليسار (%)"),
          top: T("المسافة من فوق (%)"),
          size: N("الحجم (بكسل)"),
        },
      },
    },
  },

  services: {
    eyebrow: L("الشارة الصغيرة"),
    title: L("العنوان"),
    body: L("الوصف"),
    items: {
      kind: "array",
      label: "الخدمات",
      of: {
        kind: "object",
        titleField: "key",
        fields: {
          key: T("مفتاح الخدمة (rides, transport...)"),
          title: L("الاسم"),
          desc: L("الوصف", true),
          image: IMG("الصورة"),
          icon: T("الإيموجي"),
        },
      },
    },
  },

  howItWorks: {
    eyebrow: L("الشارة الصغيرة"),
    title: L("العنوان"),
    steps: {
      kind: "array",
      label: "الخطوات",
      of: {
        kind: "object",
        titleField: "no",
        fields: { no: T("الرقم (01, 02...)"), title: L("العنوان"), desc: L("الوصف", true) },
      },
    },
  },

  features: {
    eyebrow: L("الشارة الصغيرة"),
    title: L("العنوان"),
    items: {
      kind: "array",
      label: "المميزات",
      of: { kind: "object", fields: { title: L("العنوان"), desc: L("الوصف", true) } },
    },
  },

  calculator: {
    eyebrow: L("الشارة الصغيرة"),
    title: L("العنوان"),
    body: L("الوصف"),
    serviceLabel: L("عنوان اختيار الخدمة"),
    serviceOptions: {
      kind: "array",
      label: "خيارات الخدمة",
      of: {
        kind: "object",
        titleField: "key",
        fields: {
          key: T("المفتاح"),
          label: L("الاسم"),
          perKm: N("السعر لكل كيلومتر"),
        },
      },
    },
    inputs: {
      kind: "object",
      label: "تسميات الحقول",
      fields: { distance: L("المسافة"), timing: L("وقت الذروة") },
    },
    peakLabel: L("نص إضافة رسوم الذروة"),
    resultLabel: L("عنوان النتيجة"),
    note: L("ملاحظة أسفل الحاسبة"),
  },

  walkthrough: {
    eyebrow: L("الشارة الصغيرة"),
    title: L("العنوان"),
    tabs: {
      kind: "array",
      label: "التابات",
      of: {
        kind: "object",
        titleField: "key",
        fields: {
          key: T("المفتاح"),
          label: L("اسم التاب"),
          image: IMG("صورة الشاشة"),
          desc: L("الوصف", true),
        },
      },
    },
  },

  plans: {
    eyebrow: L("الشارة الصغيرة"),
    title: L("العنوان"),
    body: L("الوصف"),
    perWeek: L("نص (/ أسبوع)"),
    currency: L("العملة"),
    ctaLabel: L("نص زرار الاشتراك (تحت كل باقة)"),
    items: {
      kind: "array",
      label: "الاشتراكات",
      of: {
        kind: "object",
        titleField: "price",
        fields: {
          name: L("اسم الباقة"),
          price: T("السعر"),
          highlighted: B("مميّزة (تتحط في النص بخط أكبر)"),
          features: { kind: "array", label: "مميزات الباقة", of: { kind: "bilingual" } },
        },
      },
    },
  },

  testimonials: {
    eyebrow: L("الشارة الصغيرة"),
    title: L("العنوان"),
    items: {
      kind: "array",
      label: "الآراء",
      of: {
        kind: "object",
        titleField: "name",
        fields: { quote: L("رأي العميل", true), name: L("الاسم"), city: L("المدينة") },
      },
    },
  },

  download: {
    eyebrow: L("الشارة الصغيرة"),
    title: L("العنوان"),
    body: L("الوصف"),
    image: IMG("الصورة"),
    appStore: L("نص App Store"),
    googlePlay: L("نص Google Play"),
    soon: L("نص 'قريبًا'"),
  },

  faq: {
    eyebrow: L("الشارة الصغيرة"),
    title: L("العنوان"),
    items: {
      kind: "array",
      label: "الأسئلة",
      of: {
        kind: "object",
        titleField: "q",
        fields: { q: L("السؤال"), a: L("الإجابة", true) },
      },
    },
  },

  footer: {
    columns: {
      kind: "array",
      label: "أعمدة الفوتر",
      of: {
        kind: "object",
        titleField: "title",
        fields: {
          title: L("عنوان العمود"),
          links: {
            kind: "array",
            label: "الروابط",
            of: {
              kind: "object",
              titleField: "href",
              fields: {
                href: LINK("وجهة الرابط"),
                label: L("النص"),
              },
            },
          },
        },
      },
    },
    rights: L("نص حقوق النشر"),
  },

  about: legalPageSchema,
  aboutBibiip: aboutBibiipSchema,
  deleteAccount: aboutBibiipSchema,
  terms: legalTextPageSchema,
  privacy: legalTextPageSchema,
  replacementPolicy: legalPageSchema,

  seo: {
    metaTitle: L("عنوان الصفحة (Title Tag)"),
    metaDescription: L("وصف الصفحة (Meta Description)", true),
    keywords: L("الكلمات المفتاحية (افصل بينهم بفاصلة)", true),
    siteName: L("اسم الموقع (Site Name)"),
    ogImage: IMG("صورة المشاركة (Open Graph / Twitter Card)"),
    canonicalUrl: T("الرابط الأساسي للموقع (Canonical URL)"),
    twitterHandle: T("حساب X / تويتر (اختياري، مثال: @beepbeep)"),
    noIndex: B("إخفاء الموقع من نتائج البحث (Noindex) - استخدمها وقت التطوير بس"),
    googleSiteVerification: T("كود تاكيد ملكية الموقع Google Search Console", {
      label: "افتح لوحة Google Search Console",
      url: "https://search.google.com/search-console?resource_id=https%3A%2F%2Fwww.bibiip.online%2F",
    }),
    contactEmail: T("إيميل التواصل (يظهر في نتائج البحث وبيانات الشركة)"),
    contactPhone: T("رقم الهاتف/واتساب للتواصل (اختياري)"),
    address: L("عنوان الشركة (يظهر في الفوتر)"),
    addressMapUrl: T("رابط العنوان على Google Maps (افتح خرائط جوجل، دوس Share، وانسخ اللينك هنا)", {
      label: "افتح Google Maps",
      url: "https://www.google.com/maps",
    }),
    social: {
      kind: "object",
      label: "روابط السوشيال ميديا",
      fields: {
        facebook: T("فيسبوك"),
        instagram: T("انستجرام"),
        tiktok: T("تيك توك"),
        youtube: T("يوتيوب"),
        linkedin: T("لينكدإن"),
        whatsapp: T("رابط واتساب (مثال: https://wa.me/2010...)"),
      },
    },
  },
};

export const sectionLabels: Record<string, Bilingual> = {
  brand: { en: "Brand Identity", ar: "هوية البراند" },
  nav: { en: "Navigation Menu", ar: "قائمة التنقل" },
  hero: { en: "Hero", ar: "الهيرو" },
  ourStory: { en: "Our Story", ar: "قصتنا" },
  services: { en: "Services", ar: "الخدمات" },
  howItWorks: { en: "How It Works", ar: "إزاي تطلب" },
  features: { en: "Features", ar: "المميزات" },
  calculator: { en: "Fare Calculator", ar: "حاسبة الرحلة" },
  walkthrough: { en: "App Walkthrough", ar: "جوا التطبيق" },
  plans: { en: "Plans", ar: "الاشتراكات" },
  testimonials: { en: "Testimonials", ar: "آراء العملاء" },
  download: { en: "Download CTA", ar: "حمّل التطبيق" },
  faq: { en: "FAQ", ar: "الأسئلة الشائعة" },
  footer: { en: "Footer", ar: "الفوتر" },
  about: { en: "About Us", ar: "من نحن" },
  aboutBibiip: { en: "About Bibiip", ar: "عن بيب بيب" },
  deleteAccount: { en: "Delete Account", ar: "حذف الحساب" },
  terms: { en: "Terms & Conditions", ar: "الشروط والأحكام" },
  privacy: { en: "Privacy Policy", ar: "سياسة الخصوصية" },
  replacementPolicy: { en: "Replacement Policy", ar: "سياسة الاستبدال" },
  seo: { en: "SEO", ar: "تحسين محركات البحث (SEO)" },
};
