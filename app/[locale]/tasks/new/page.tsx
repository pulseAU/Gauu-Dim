import { notFound, redirect } from "next/navigation";
import PostTaskWizard from "@/components/PostTaskWizard";
import { getCurrentUser } from "@/lib/auth";
import { getDict, isLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function NewTaskPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const here = `/${locale}/tasks/new`;
  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/login?next=${encodeURIComponent(here)}`);
  if (user.needsName) redirect(`/${locale}/welcome?next=${encodeURIComponent(here)}`);

  const t = getDict(locale).post;
  return (
    <main className="narrow narrow--wide">
      <h1>{t.title}</h1>
      <p className="narrow__intro">{t.intro}</p>
      <PostTaskWizard locale={locale} />
    </main>
  );
}
