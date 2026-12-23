import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import HomeSearch from "@/components/HomeSearch";
import LatestTasks from "@/components/LatestTasks";
import { assetUrl } from "@/lib/assets";
import { getDict, isLocale } from "@/lib/i18n";
import { listTasks } from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { brand, home } = getDict(locale);
  return { title: `${brand} | ${home.market}`, description: home.intro };
}


export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale);
  const h = dict.home;
  const browse = `/${locale}/tasks`;
  const post = `${browse}/new`;
  const isDemo = process.env.NEXT_PUBLIC_READ_ONLY_DEMO === "true";
  const open = (await listTasks()).filter((task) => task.status === "open");
  const fresh = [...open]
    .sort((a, b) => b.postedAt.localeCompare(a.postedAt))
    .slice(0, 200);

  return (
    <main className="home">
      <section className="home__top" aria-labelledby="home-title">
        <div className="home__intro">
          <h1 className="home__title" id="home-title">
            <span>{h.headline}</span>
            <span>{h.headlineAccent}</span>
          </h1>
          <p className="home__intro-copy">{h.intro}</p>
          <div className="home__actions">
            {isDemo ? (
              <Link href={browse} className="button">{dict.nav.browse}</Link>
            ) : (
              <>
                <Link href={post} className="button">{dict.nav.post}</Link>
                <Link href={browse} className="button button--ghost">{dict.nav.browse}</Link>
              </>
            )}
          </div>
          <HomeSearch locale={locale} />
        </div>
        <figure className="home__photo">
          {/* A static image keeps the hero available in the GitHub Pages export. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assetUrl("/marketplace-home.webp")} alt="" width={1000} height={667} fetchPriority="high" />
        </figure>
      </section>

      {fresh.length > 0 && (
        <section className="home__block" aria-labelledby="fresh-h">
          <h2 id="fresh-h">{h.recentTitle}</h2>
          <LatestTasks tasks={fresh} locale={locale} />
        </section>
      )}

      <section className="home__block how" aria-labelledby="how-h">
        <h2 id="how-h">{h.howTitle}</h2>
        <ol className="how__list">
          {h.how.map((step, index) => (
            <li key={step.h}>
              <span className="how__n" aria-hidden="true">{index + 1}</span>
              <div>
                <strong>{step.h}</strong>
                <p>{step.p}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {!isDemo && (
        <section className="home__block" aria-labelledby="quick-h">
          <h2 id="quick-h">{h.quickTitle}</h2>
          <ul className="quick">
            {h.ideas.map((idea) => (
              <li key={idea.title}>
                <Link href={`${post}?title=${encodeURIComponent(idea.title)}&category=${idea.category}`}>
                  {idea.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
