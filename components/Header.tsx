import Link from "next/link";
import LanguageSwitch from "./LanguageSwitch";
import { logoutAction } from "@/app/[locale]/auth-actions";
import { getCurrentUser } from "@/lib/auth";
import type { Dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export default async function Header({ locale, dict }: { locale: Locale; dict: Dict }) {
  const user = await getCurrentUser();
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href={`/${locale}/tasks`} className="brand" aria-label={dict.brandFull}>
          <span className="brand__mark" aria-hidden="true">{dict.brandMark}</span>
          <span className="brand__name">{dict.brand}</span>
        </Link>
        <nav className="site-nav" aria-label="Main">
          <Link href={`/${locale}/tasks`} className="site-nav__link">{dict.nav.browse}</Link>
          <Link href={`/${locale}/tasks/new`} className="site-nav__link">{dict.nav.post}</Link>
          {user ? (
            <form action={logoutAction} className="site-nav__form">
              <input type="hidden" name="locale" value={locale} />
              {user.displayName && <span className="site-nav__user">{user.displayName}</span>}
              <button type="submit" className="site-nav__link site-nav__button">{dict.nav.logout}</button>
            </form>
          ) : (
            <Link href={`/${locale}/login`} className="site-nav__link">{dict.nav.login}</Link>
          )}
          <LanguageSwitch locale={locale} label={dict.nav.language} />
        </nav>
      </div>
    </header>
  );
}
