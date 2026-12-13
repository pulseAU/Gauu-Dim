import { notFound, redirect } from "next/navigation";
import NameForm from "@/components/NameForm";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { getDict, isLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function WelcomePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { next } = await searchParams;
  const target = safeNext(next, locale);

  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/login?next=${encodeURIComponent(target)}`);
  if (!user.needsName) redirect(target);

  const t = getDict(locale).auth;
  return (
    <main className="narrow">
      <h1>{t.welcomeTitle}</h1>
      <p className="narrow__intro">{t.welcomeIntro}</p>
      <NameForm locale={locale} next={target} />
    </main>
  );
}
