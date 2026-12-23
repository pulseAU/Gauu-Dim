import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { INFO, INFO_SLUGS, type InfoSlug } from "@/lib/info";

type Params = Promise<{ locale: string; slug: string }>;

function pageFor(locale: string, slug: string) {
  if (!isLocale(locale) || !(INFO_SLUGS as readonly string[]).includes(slug)) return null;
  return INFO[locale].pages[slug as InfoSlug];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const page = pageFor(locale, slug);
  if (!page || !isLocale(locale)) return {};
  return { title: `${page.title} | ${getDict(locale).brand}`, description: page.intro };
}

export default async function HelpPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  const page = pageFor(locale, slug);
  if (!page || !isLocale(locale)) notFound();
  // An address set on the host is shown on the contact page. Nothing personal lives in the repo.
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

  return (
    <main className="page info">
      <h1 className="page__title">{page.title}</h1>
      <p className="info__draft">{INFO[locale].draft}</p>
      <p>{page.intro}</p>
      {page.sections.map((section, i) => (
        <section key={section.h ?? i}>
          {section.h && <h2>{section.h}</h2>}
          {section.p && <p>{slug === "contact" && email ? <a href={`mailto:${email}`}>{email}</a> : section.p}</p>}
          {section.list && (
            <ul>
              {section.list.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <p>
        <Link href={`/${locale}`}>{getDict(locale).footer.home}</Link>
      </p>
    </main>
  );
}
