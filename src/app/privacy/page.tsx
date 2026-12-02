import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { getContent } from "@/lib/getContent";
import { legalAppFrom, resolveLegal } from "@/lib/getLegal";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getContent("privacy");
  return {
    title: `${page.title.ar} | بيب بيب`,
    description: page.description.ar,
  };
}

// نفس نص الداشبورد: /privacy للعميل و /privacy?app=driver للكابتن (زي روابط جوجل بلاي)
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const app = legalAppFrom((await searchParams).app);
  return <InfoPage pageKey="privacy" legal={await resolveLegal("privacy", app)} />;
}
