import Link from "next/link";
import LanguageSwitch from "./LanguageSwitch";
import type { Dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

/** Header for the static GitHub Pages demo. There is no server, so no login or posting. */
export default function Header({ locale, dict }: { locale: Locale; dict: Dict }) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href={`/${locale}`} className="brand" aria-label={dict.brandFull}>
          <span className="brand__mark" aria-hidden="true">{dict.brandMark}</span>
          <span className="brand__name">{dict.brand}</span>
        </Link>
        <nav className="site-nav" aria-label="Main">
          <Link href={`/${locale}/tasks`} className="site-nav__link site-nav__wide">{dict.nav.browse}</Link>
          <Link href={`/${locale}/messages`} className="site-nav__link site-nav__wide">{dict.nav.messages}</Link>
          <Link href={`/${locale}/my-tasks`} className="site-nav__link site-nav__wide">{dict.nav.myTasks}</Link>
          <Link href={`/${locale}/tasks/new`} className="button button--post button--small site-nav__wide">{dict.nav.post}</Link>
          <LanguageSwitch locale={locale} label={dict.nav.language} />
        </nav>
      </div>
    </header>
  );
}
