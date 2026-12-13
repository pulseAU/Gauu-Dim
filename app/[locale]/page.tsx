import Link from "next/link";
import { notFound } from "next/navigation";
import HomeGreeting from "@/components/HomeGreeting";
import HomePrompt from "@/components/HomePrompt";
import Icon from "@/components/Icon";
import TaskCard from "@/components/TaskCard";
import { categoryLabel } from "@/lib/format";
import { getDict, isLocale } from "@/lib/i18n";
import { CATEGORIES } from "@/lib/reference";
import { listTasks } from "@/lib/repository";

// Sample data is generated relative to the current time, so render on every request.
export const dynamic = "force-dynamic";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale);
  const fresh = (await listTasks())
    .filter((t) => t.status === "open")
    .sort((a, b) => (a.postedAt < b.postedAt ? 1 : -1))
    .slice(0, 3);

  return (
    <main className="home">
      <section className="hero">
        <div className="hero__inner">
          <HomeGreeting dict={dict} />
          <h1 className="hero__title">{dict.home.headline}</h1>
          <HomePrompt locale={locale} />
        </div>
      </section>

      <section className="home__section" aria-labelledby="cats-h">
        <h2 id="cats-h">{dict.home.categoriesTitle}</h2>
        <p className="home__sub">{dict.home.categoriesSub}</p>
        <ul className="cat-grid">
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <Link href={`/${locale}/tasks?category=${c.id}`} className="cat-tile">
                <Icon name={c.id} size={30} />
                <span>{categoryLabel(c, locale)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {fresh.length > 0 && (
        <section className="home__section" aria-labelledby="fresh-h">
          <div className="home__row">
            <h2 id="fresh-h">{dict.home.recentTitle}</h2>
            <Link href={`/${locale}/tasks`} className="link-button">{dict.home.recentAll}</Link>
          </div>
          <div className="home__cards">
            {fresh.map((t) => (
              <TaskCard key={t.id} task={t} locale={locale} dict={dict} active={false} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
