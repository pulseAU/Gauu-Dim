import Link from "next/link";
import { INFO, INFO_SLUGS } from "@/lib/info";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export default function Footer({ locale }: { locale: Locale }) {
  const dict = getDict(locale);
  return (
    <footer className="footer">
      <nav aria-label={dict.footer.nav}>
        <ul>
          {INFO_SLUGS.map((slug) => (
            <li key={slug}>
              <Link href={`/${locale}/help/${slug}`}>{INFO[locale].pages[slug].title}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <p>
        {dict.brand} · {dict.footer.note}
      </p>
    </footer>
  );
}
