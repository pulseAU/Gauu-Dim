import { notFound, redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { getDict, isLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function LoginPage({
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
  if (user) redirect(user.needsName ? `/${locale}/welcome?next=${encodeURIComponent(target)}` : target);

  const t = getDict(locale).auth;
  return (
    <main className="narrow">
      <h1>{t.title}</h1>
      <p className="narrow__intro">{t.intro}</p>
      <LoginForm locale={locale} next={target} />
    </main>
  );
}
