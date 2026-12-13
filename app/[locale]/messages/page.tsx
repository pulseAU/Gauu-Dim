import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";

export default async function MessagesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale).messages;
  return (
    <main className="page">
      <h1 className="page__title">{t.title}</h1>
      <div className="empty-state empty-state--tall">
        <svg width="140" height="110" viewBox="0 0 140 110" fill="none" aria-hidden="true">
          <rect x="18" y="28" width="104" height="64" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="3" />
          <path d="M22 34l48 34 48-34" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="112" cy="26" r="9" fill="var(--accent)" />
          <path d="M108 26l3 3 5-6" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h2>{t.empty}</h2>
        <p>{t.sub}</p>
        <p className="empty-state__note">{t.note}</p>
        <Link href={`/${locale}/tasks`} className="button">{t.browse}</Link>
      </div>
    </main>
  );
}
