import "@fontsource/righteous/400.css";
import "./globals.css";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import TabBar from "@/components/TabBar";
import { assetUrl } from "@/lib/assets";
import { getDict, isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDict(locale);
  // Link previews (WhatsApp and others) need a full address for the picture.
  const site =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return {
    metadataBase: new URL(site),
    openGraph: {
      siteName: dict.brand,
      type: "website",
      locale: locale === "zh-HK" ? "zh_HK" : "en_HK",
      images: [{ url: new URL(assetUrl("/og.png"), site).toString(), width: 1200, height: 630 }],
    },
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
  // An address without a language goes to the Chinese "page not found".
  if (!isLocale(locale)) redirect("/zh-HK/not-found");
  const dict = getDict(locale);
  // Sample data wins, then the pilot notice (the code is shown on screen), otherwise no strip.
  const banner =
    process.env.SEED_SAMPLE_DATA !== "false" ? dict.sampleBanner : process.env.AUTH_DEV_SHOW_CODE === "true" ? dict.pilotBanner : null;

  return (
    <html lang={locale} data-banner={banner ? "on" : "off"}>
      <body>
        <Header locale={locale} dict={dict} />
        {banner && (
          <div className="sample-banner" role="note">
            {banner}
          </div>
        )}
        {children}
        <Footer locale={locale} />
        <TabBar locale={locale} />
      </body>
    </html>
  );
}
