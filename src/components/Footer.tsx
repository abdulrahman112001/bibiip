"use client";

import { useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useLang } from "@/lib/i18n";
import type { LegalPageContent } from "@/lib/content";
import ContactModal from "./ContactModal";
import SocialIcon, { type SocialPlatform } from "./SocialIcon";

type FooterPage = Pick<LegalPageContent, "eyebrow" | "sections" | "hideInFooter">;

type Props = {
  brand: typeof import("@/lib/content").brand;
  data: typeof import("@/lib/content").footer;
  seo: typeof import("@/lib/content").seo;
  pages: Record<"about" | "terms" | "privacy" | "replacementPolicy" | "deleteAccount", FooterPage>;
};

function resolveTwitterUrl(handle: string): string {
  if (!handle) return "";
  return handle.startsWith("http") ? handle : `https://x.com/${handle.replace(/^@/, "")}`;
}

export default function Footer({ brand, data, seo, pages }: Props) {
  const { t, img } = useLang();
  const pathname = usePathname();
  const [contactOpen, setContactOpen] = useState(false);
  const pageGroups = [
    { key: "about", page: pages.about },
    { key: "terms", page: pages.terms },
    { key: "privacy", page: pages.privacy },
    { key: "replacement-policy", page: pages.replacementPolicy },
    { key: "delete-account", page: pages.deleteAccount },
  ] as const;
  // صفحات ليها رابطين: للعميل وللكابتن (الشروط والخصوصية بنسختين، وحذف الحساب بقسمين في نفس الصفحة)
  const roleLinks: Record<string, { customer: string; captain: string }> = {
    terms: { customer: "/terms", captain: "/terms?app=driver" },
    privacy: { customer: "/privacy", captain: "/privacy?app=driver" },
    "delete-account": { customer: "/delete-account#section-1", captain: "/delete-account#section-2" },
  };
  // كل صفحة ليها اختيار "إخفاء من الفوتر" في الأدمن (الصفحة نفسها بتفضل شغالة بالرابط)
  const visibleGroups = pageGroups.filter(({ page }) => !page.hideInFooter);

  const allSocialLinks: { label: string; platform: SocialPlatform; href: string }[] = [
    { label: "Email", platform: "email", href: seo.contactEmail ? `mailto:${seo.contactEmail}` : "" },
    { label: "Phone", platform: "phone", href: seo.contactPhone ? `tel:${seo.contactPhone.replace(/\s+/g, "")}` : "" },
    { label: "Facebook", platform: "facebook", href: seo.social.facebook },
    { label: "Instagram", platform: "instagram", href: seo.social.instagram },
    { label: "TikTok", platform: "tiktok", href: seo.social.tiktok },
    { label: "X", platform: "x", href: resolveTwitterUrl(seo.twitterHandle) },
    { label: "YouTube", platform: "youtube", href: seo.social.youtube },
    { label: "LinkedIn", platform: "linkedin", href: seo.social.linkedin },
    { label: "WhatsApp", platform: "whatsapp", href: seo.social.whatsapp },
  ];
  const socialLinks = allSocialLinks.filter((s) => s.href);

  return (
    <footer className="border-t border-white/10 bg-brand-ink py-16">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 md:grid-cols-5">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <Image src={img(brand.logo) || "/brand/logo.png"} alt={t(brand.name)} width={36} height={36} className="rounded-lg" />
              <span className="text-lg font-extrabold text-white">{t(brand.name)}</span>
            </div>
            <p className="mt-4 max-w-xs text-sm text-white/70">{t(brand.tagline)}</p>
            {(t(seo.address) || seo.addressMapUrl) && (
              <a
                href={seo.addressMapUrl || undefined}
                target={seo.addressMapUrl ? "_blank" : undefined}
                rel={seo.addressMapUrl ? "noopener noreferrer" : undefined}
                className="mt-4 flex max-w-xs items-start gap-2 text-sm text-white/70 transition-colors hover:text-brand-yellow"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mt-0.5 shrink-0"
                >
                  <path d="M12 21s-7-6.3-7-11.5A7 7 0 0 1 19 9.5C19 14.7 12 21 12 21Z" />
                  <circle cx="12" cy="9.5" r="2.3" />
                </svg>
                <span>{t(seo.address) || t({ en: "View our location", ar: "شوف موقعنا على الخريطة" })}</span>
              </a>
            )}
          </div>

          {data.columns.map((col) => (
            <div key={t(col.title)}>
              <h3 className="text-sm font-bold text-white">{t(col.title)}</h3>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) =>
                  link.href === "#contact" ? (
                    <li key={t(link.label)}>
                      <button
                        type="button"
                        onClick={() => setContactOpen(true)}
                        className="text-sm text-white/70 transition-colors hover:text-brand-yellow"
                      >
                        {t(link.label)}
                      </button>
                    </li>
                  ) : (
                    <li key={t(link.label)}>
                      <a
                        href={link.href.startsWith("#") && pathname !== "/" ? `/${link.href}` : link.href}
                        className="text-sm text-white/70 transition-colors hover:text-brand-yellow"
                      >
                        {t(link.label)}
                      </a>
                    </li>
                  )
                )}
              </ul>
            </div>
          ))}

          {visibleGroups.length > 0 && (
          <div>
            <h3 className="text-sm font-bold text-white">
              {t({ en: "Page sections", ar: "أقسام الصفحات" })}
            </h3>
            <div className="mt-4 space-y-4">
              {visibleGroups.map(({ key, page }) =>
                // الشروط والخصوصية: نص واحد بمحرر (مفيش أقسام)، فبدل قايمة الأقسام: رابط للعميل ورابط للكابتن
                roleLinks[key] ? (
                  <div key={key}>
                    <div className="text-sm font-semibold text-white/80">{t(page.eyebrow)}</div>
                    <ul className="mt-2 space-y-2 border-s-2 border-white/15 ps-3">
                      <li>
                        <a href={roleLinks[key].customer} className="text-xs text-white/60 transition-colors hover:text-brand-yellow">
                          {t({ en: "For customers", ar: "للعميل" })}
                        </a>
                      </li>
                      <li>
                        <a
                          href={roleLinks[key].captain}
                          className="text-xs text-white/60 transition-colors hover:text-brand-yellow"
                        >
                          {t({ en: "For captains", ar: "للكابتن" })}
                        </a>
                      </li>
                    </ul>
                  </div>
                ) : (
                <details key={key} className="group">
                  <summary className="cursor-pointer text-sm font-semibold text-white/80 transition-colors hover:text-brand-yellow">
                    {t(page.eyebrow)}
                  </summary>
                  <ul className="mt-2 space-y-2 border-s-2 border-white/15 ps-3">
                    <li>
                      <a
                        href={`/${key}#top`}
                        className="text-xs text-white/60 transition-colors hover:text-brand-yellow"
                      >
                        {t({ en: "Page introduction", ar: "مقدمة الصفحة" })}
                      </a>
                    </li>
                    {page.sections.map((section, index) => (
                      <li key={`${key}-${index}`}>
                        <a
                          href={`/${key}#section-${index + 1}`}
                          className="text-xs text-white/60 transition-colors hover:text-brand-yellow"
                        >
                          {t(section.title)}
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
                )
              )}
            </div>
          </div>
          )}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 md:flex-row">
          <p className="text-xs text-white/50">
            © {new Date().getFullYear()} {t(brand.name)}. {t(data.rights)}
          </p>
          {socialLinks.length > 0 && (
            <div className="flex items-center gap-2.5">
              {socialLinks.map((s) => {
                const isExternal = s.platform !== "email" && s.platform !== "phone";
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    title={s.label}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-brand-yellow hover:text-brand-ink"
                  >
                    <SocialIcon platform={s.platform} />
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </footer>
  );
}
