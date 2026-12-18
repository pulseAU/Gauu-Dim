import Link from "next/link";
import LanguageSwitch from "./LanguageSwitch";
import { getCurrentUser } from "@/lib/auth";
import type { Dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

/**
 * On wide screens this is the main navigation. On phones the bottom tab bar does that job,
 * so the header shrinks to the brand and the language switch.
 */
export default async function Header({ locale, dict }: { locale: Locale; dict: Dict }) {
  const user = await getCurrentUser();
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href={`/${locale}`} className="brand" aria-label={dict.brandFull}>
          <span className="brand__mark" aria-hidden="true">{dict.brandMark}</span>
          <span className="brand__wordmark">
            <span className="brand__name">{dict.brand}</span>
            <span className="brand__cantonese" lang="yue-Hant">{dict.brandCantonese}</span>
          </span>
        </Link>
        <nav className="site-nav" aria-label="Main">
          <Link href={`/${locale}/tasks`} className="site-nav__link site-nav__wide">{dict.nav.browse}</Link>
          <Link href={`/${locale}/my-tasks`} className="site-nav__link site-nav__wide">{dict.nav.myTasks}</Link>
          <Link href={`/${locale}/messages`} className="site-nav__link site-nav__wide">{dict.nav.messages}</Link>
          <Link href={`/${locale}/tasks/new`} className="button button--post button--small site-nav__wide">{dict.nav.post}</Link>
          {user ? (
            <Link href={`/${locale}/account`} className="site-nav__link site-nav__wide site-nav__user">
              {user.displayName || dict.nav.account}
            </Link>
          ) : (
            <Link href={`/${locale}/login`} className="site-nav__link site-nav__wide">{dict.nav.login}</Link>
          )}
          <LanguageSwitch locale={locale} label={dict.nav.language} />
        </nav>
      </div>
    </header>
  );
}
