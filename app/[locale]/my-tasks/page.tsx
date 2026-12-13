import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import MyTasksList from "@/components/MyTasksList";
import { getCurrentUser } from "@/lib/auth";
import { getDict, isLocale } from "@/lib/i18n";
import { listTasks } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function MyTasksPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale);
  const t = dict.myTasks;
  const here = `/${locale}/my-tasks`;

  const user = await getCurrentUser();
  if (user?.needsName) redirect(`/${locale}/welcome?next=${encodeURIComponent(here)}`);

  if (!user) {
    return (
      <main className="page">
        <h1 className="page__title">{t.title}</h1>
        <div className="empty-state">
          <h2>{t.loginTitle}</h2>
          <p>{t.loginSub}</p>
          <Link href={`/${locale}/login?next=${encodeURIComponent(here)}`} className="button">{t.login}</Link>
        </div>
      </main>
    );
  }

  const mine = (await listTasks()).filter((x) => x.posterId === user.id);
  return (
    <main className="page">
      <h1 className="page__title">{t.title}</h1>
      <MyTasksList tasks={mine} locale={locale} />
    </main>
  );
}
