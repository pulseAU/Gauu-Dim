import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import TaskCard from "@/components/TaskCard";
import { getCurrentUser } from "@/lib/auth";
import { formatHKD } from "@/lib/format";
import { getDict, isLocale } from "@/lib/i18n";
import { listMyOffers } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function MyOffersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale);
  const t = dict.myOffers;
  const here = `/${locale}/my-offers`;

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

  const offers = await listMyOffers(user.id);
  return (
    <main className="page">
      <h1 className="page__title">{t.title}</h1>
      {offers.length === 0 ? (
        <div className="empty-state">
          <h2>{t.emptyTitle}</h2>
          <p>{t.empty}</p>
          <Link href={`/${locale}/tasks`} className="button">{t.browse}</Link>
        </div>
      ) : (
        <div className="mytasks__cards">
          {offers.map((o) => (
            <div key={o.offerId} className="myoffer">
              <p className={`myoffer__state myoffer__state--${o.state}`}>
                {t.state[o.state]}
                {o.price ? <span>{`${t.yourPrice} ${formatHKD(o.price, locale)}`}</span> : null}
              </p>
              <TaskCard task={o.task} locale={locale} dict={dict} active={false} />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
