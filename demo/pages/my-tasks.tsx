import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";

const TEXT = {
  "zh-HK": { h: "呢個展示版冇登入功能", p: "完整版登入之後，你發佈過嘅任務會顯示喺呢度。" },
  en: { h: "Log in isn't available in the demo", p: "In the full version, the tasks you post show up here." },
} as const;

export default async function MyTasksPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale).myTasks;
  return (
    <main className="page">
      <h1 className="page__title">{t.title}</h1>
      <div className="empty-state">
        <h2>{TEXT[locale].h}</h2>
        <p>{TEXT[locale].p}</p>
      </div>
    </main>
  );
}
