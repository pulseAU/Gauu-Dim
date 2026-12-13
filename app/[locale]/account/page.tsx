import Link from "next/link";
import { notFound } from "next/navigation";
import { logoutAction } from "@/app/[locale]/auth-actions";
import Avatar from "@/components/Avatar";
import Icon from "@/components/Icon";
import NameForm from "@/components/NameForm";
import { getCurrentUser } from "@/lib/auth";
import { getDict, isLocale, otherLocale } from "@/lib/i18n";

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

  const soon = (icon: string, label: string) => (
    <li>
      <div className="settings__row settings__row--soon" aria-disabled="true">
        <Icon name={icon} size={22} />
        <span className="settings__text">{label}</span>
        <span className="settings__value">{t.comingSoon}</span>
      </div>
    </li>
  );

  return (
    <main className="page">
      <section className="profile-card">
        <Avatar name={user.displayName || "?"} size={64} />
        <div>
          <h1 className="profile-card__name">{user.displayName || t.title}</h1>
        </div>
      </section>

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
        {soon("bell", t.notifications)}
        {soon("card", t.payments)}
      </ul>

      <h2 className="settings__heading">{t.earning}</h2>
      <ul className="settings">{soon("bell", t.alerts)}</ul>

      <form action={logoutAction} className="account__logout">
        <input type="hidden" name="locale" value={locale} />
        <button type="submit" className="button button--ghost">{t.logout}</button>
      </form>
    </main>
  );
}
