import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import { getDict, isLocale, otherLocale } from "@/lib/i18n";

const TEXT = {
  "zh-HK": { h: "呢個展示版冇登入功能", p: "你可以喺呢度轉語言。" },
  en: { h: "Log in isn't available in the demo", p: "You can still switch the language here." },
} as const;

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale).account;
  const other = otherLocale(locale);
  return (
    <main className="page">
      <h1 className="page__title">{t.title}</h1>
      <div className="empty-state">
        <h2>{TEXT[locale].h}</h2>
        <p>{TEXT[locale].p}</p>
      </div>
      <ul className="settings">
        <li>
          <Link href={`/${other}/account`} className="settings__row" hrefLang={other} lang={other}>
            <Icon name="globe" size={22} />
            <span className="settings__text">{t.language}</span>
            <span className="settings__value">{t.languageValue}</span>
            <span className="settings__value settings__value--accent">{t.switchTo}</span>
          </Link>
        </li>
      </ul>
    </main>
  );
}
