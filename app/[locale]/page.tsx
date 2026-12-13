import Link from "next/link";
import { notFound } from "next/navigation";
import HomeGreeting from "@/components/HomeGreeting";
import HomeSearch from "@/components/HomeSearch";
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
  const h = dict.home;
  const fresh = (await listTasks())
    .filter((t) => t.status === "open")
    .sort((a, b) => (a.postedAt < b.postedAt ? 1 : -1))
    .slice(0, 6);

  return (
    <main className="home">
      <section className="home__top">
        <HomeGreeting dict={dict} />
        <h1 className="home__title">{h.headline}</h1>
        <HomeSearch locale={locale} />
      </section>

      <nav className="catrail" aria-label={h.categoriesTitle}>
        <ul>
          {CATEGORIES.map((c, i) => (
            <li key={c.id}>
              <Link href={`/${locale}/tasks?category=${c.id}`} className="catrail__item">
                <span className="catrail__dot" style={{ "--h": (i * 47) % 360 } as React.CSSProperties}>
                  <Icon name={c.id} size={26} />
                </span>
                <span className="catrail__label">{categoryLabel(c, locale)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="home__block">
        <Link href={`/${locale}/tasks/new`} className="postcard">
          <span className="postcard__icon"><Icon name="plus" size={28} /></span>
          <span className="postcard__text">
            <strong>{h.postCta}</strong>
            <span>{h.postSub}</span>
          </span>
          <Icon name="chevronRight" size={22} />
        </Link>
      </section>

      {fresh.length > 0 && (
        <section className="home__block" aria-labelledby="fresh-h">
          <div className="home__row">
            <h2 id="fresh-h">{h.recentTitle}</h2>
            <Link href={`/${locale}/tasks`} className="link-button">{h.recentAll}</Link>
          </div>
          <div className="rail">
            {fresh.map((t) => (
              <TaskCard key={t.id} task={t} locale={locale} dict={dict} active={false} />
            ))}
          </div>
        </section>
      )}

      <section className="home__block" aria-labelledby="how-h">
        <h2 id="how-h">{h.howTitle}</h2>
        <ol className="how">
          {h.how.map((s, i) => (
            <li key={s.h}>
              <span className="how__n">{i + 1}</span>
              <span>
                <strong>{s.h}</strong>
                <span>{s.p}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="home__block" aria-labelledby="quick-h">
        <h2 id="quick-h">{h.quickTitle}</h2>
        <p className="home__sub">{h.quickSub}</p>
        <ul className="quick">
          {h.ideas.map((idea) => (
            <li key={idea.title}>
              <Link
                href={`/${locale}/tasks/new?title=${encodeURIComponent(idea.title)}&category=${idea.category}`}
                className="quick__item"
              >
                <Icon name={idea.category} size={22} />
                <span>{idea.title}</span>
                <Icon name="arrowRight" size={18} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
