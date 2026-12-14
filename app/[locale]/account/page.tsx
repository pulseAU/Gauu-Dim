import Link from "next/link";
import { notFound } from "next/navigation";
import { logoutAction } from "@/app/[locale]/auth-actions";
import Avatar from "@/components/Avatar";
import Icon from "@/components/Icon";
import NameForm from "@/components/NameForm";
import { getCurrentUser } from "@/lib/auth";
import { getDict, isLocale, otherLocale } from "@/lib/i18n";
import { listMyOffers, listTasks } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale);
  const t = dict.account;
  const here = `/${locale}/account`;
  const user = await getCurrentUser();
  const other = otherLocale(locale);

  const languageRow = (
    <Link href={`/${other}/account`} className="settings__row" hrefLang={other} lang={other}>
      <Icon name="globe" size={22} />
      <span className="settings__text">{t.language}</span>
      <span className="settings__value">{t.languageValue}</span>
      <span className="settings__value settings__value--accent">{t.switchTo}</span>
    </Link>
  );

  if (!user) {
    return (
      <main className="page">
        <h1 className="page__title">{t.title}</h1>
        <div className="empty-state">
          <h2>{t.loginTitle}</h2>
          <p>{t.loginSub}</p>
          <Link href={`/${locale}/login?next=${encodeURIComponent(here)}`} className="button">{t.login}</Link>
        </div>
        <ul className="settings">
          <li>{languageRow}</li>
        </ul>
      </main>
    );
  }

  const mineCount = (await listTasks()).filter((x) => x.posterId === user.id).length;
  const offerCount = (await listMyOffers(user.id)).length;

  const soon = (icon: string, label: string) => (
    <div className="shortcut shortcut--soon" aria-disabled="true">
      <Icon name={icon} size={24} />
      <strong>{label}</strong>
      <span>{t.comingSoon}</span>
    </div>
  );

  return (
    <main className="page">
      <section className="me">
        <Avatar name={user.displayName || "?"} size={64} />
        <h1 className="me__name">{user.displayName || t.title}</h1>
      </section>

      <div className="shortcuts">
        <Link href={`/${locale}/my-tasks`} className="shortcut">
          <Icon name="clipboard" size={24} />
          <strong>{t.shortcuts.myTasks}</strong>
          <span>{mineCount}</span>
        </Link>
        <Link href={`/${locale}/my-offers`} className="shortcut">
          <Icon name="tag" size={24} />
          <strong>{t.shortcuts.offers}</strong>
          <span>{offerCount}</span>
        </Link>
        {soon("note", t.shortcuts.saved)}
        {soon("bell", t.shortcuts.alerts)}
      </div>

      <h2 className="settings__heading">{t.settings}</h2>
      <ul className="settings">
        <li>
          <details className="settings__details">
            <summary className="settings__row">
              <Icon name="user" size={22} />
              <span className="settings__text">{t.personal}</span>
              <span className="settings__value">{user.displayName}</span>
              <Icon name="chevronRight" size={18} />
            </summary>
            <div className="settings__panel">
              <NameForm locale={locale} next={here} initial={user.displayName} />
            </div>
          </details>
        </li>
        <li>{languageRow}</li>
        <li>
          <div className="settings__row settings__row--soon" aria-disabled="true">
            <Icon name="bell" size={22} />
            <span className="settings__text">{t.notifications}</span>
            <span className="settings__value">{t.comingSoon}</span>
          </div>
        </li>
        <li>
          <div className="settings__row settings__row--soon" aria-disabled="true">
            <Icon name="card" size={22} />
            <span className="settings__text">{t.payments}</span>
            <span className="settings__value">{t.comingSoon}</span>
          </div>
        </li>
      </ul>

      <form action={logoutAction} className="account__logout">
        <input type="hidden" name="locale" value={locale} />
        <button type="submit" className="button button--ghost">{t.logout}</button>
      </form>
    </main>
  );
}
