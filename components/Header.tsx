import Link from "next/link";
import Avatar from "./Avatar";
import Icon from "./Icon";
import LanguageSwitch from "./LanguageSwitch";
import { getCurrentUser } from "@/lib/auth";
import type { Dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

/**
 * On wide screens this is the main navigation. On phones the bottom tab bar does that job,
 * so the header shrinks to the brand, the language switch and the user button.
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
          <LanguageSwitch locale={locale} label={dict.nav.language} />
          <Link
            href={user ? `/${locale}/account` : `/${locale}/login`}
            className="site-user"
            aria-label={user ? dict.nav.account : dict.nav.login}
          >
            {user?.displayName ? <Avatar name={user.displayName} size={36} /> : <Icon name="user" size={22} />}
            <span className="site-user__text">{user ? user.displayName || dict.nav.account : dict.nav.login}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
