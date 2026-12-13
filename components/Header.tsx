import Link from "next/link";
import LanguageSwitch from "./LanguageSwitch";
import type { Dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export default function Header({ locale, dict }: { locale: Locale; dict: Dict }) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href={`/${locale}/tasks`} className="brand" aria-label={`${dict.brand} ${dict.brandZh}`}>
          <span className="brand__mark" aria-hidden="true">{dict.brandZh}</span>
          <span className="brand__name">{dict.brand}</span>
        </Link>
        <nav className="site-nav" aria-label="Main">
          <Link href={`/${locale}/tasks`} className="site-nav__link site-nav__link--active">
            {dict.nav.browse}
          </Link>
          <span className="site-nav__link site-nav__link--disabled" aria-disabled="true">
            {dict.nav.post}
          </span>
          <span className="site-nav__link site-nav__link--disabled" aria-disabled="true">
            {dict.nav.login}
          </span>
          <LanguageSwitch locale={locale} label={dict.nav.language} />
        </nav>
      </div>
    </header>
  );
}
