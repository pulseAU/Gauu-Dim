import "./globals.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import TabBar from "@/components/TabBar";
import { getDict, isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDict(locale);
  return {
    title: `${dict.browse.title} | ${dict.brandFull}`,
    description:
      locale === "zh-HK"
        ? "喺香港發佈任務，收取報價，揀選合適嘅幫手。"
        : "Post a task in Hong Kong, get offers and pick the right person.",
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale);

  return (
    <html lang={locale}>
      <body>
        <Header locale={locale} dict={dict} />
        <div className="sample-banner" role="note">
          {dict.sampleBanner}
        </div>
        {children}
        <TabBar locale={locale} />
      </body>
    </html>
  );
}
