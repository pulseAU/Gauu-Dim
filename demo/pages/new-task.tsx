import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";

const TEXT = {
  "zh-HK": { h: "呢個展示版唔可以發佈任務", p: "你可以睇下任務、地圖同篩選。完整版登入後就可以發佈任務。", back: "瀏覽任務" },
  en: { h: "Posting isn't available in this demo", p: "You can browse tasks, the map and the filters. In the full version you log in and post.", back: "Browse tasks" },
} as const;

export default async function NewTaskPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale).post;
  return (
    <main className="page">
      <h1 className="page__title">{t.title}</h1>
      <div className="empty-state">
        <h2>{TEXT[locale].h}</h2>
        <p>{TEXT[locale].p}</p>
        <Link href={`/${locale}/tasks`} className="button">{TEXT[locale].back}</Link>
      </div>
    </main>
  );
}
