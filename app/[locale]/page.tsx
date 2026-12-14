import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import HomeSearch from "@/components/HomeSearch";
import Icon from "@/components/Icon";
import TaskCard from "@/components/TaskCard";
import { assetUrl } from "@/lib/assets";
import { categoryLabel } from "@/lib/format";
import { getDict, isLocale } from "@/lib/i18n";
import { CATEGORIES } from "@/lib/reference";
import { listTasks } from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { brand, home } = getDict(locale);
  return { title: `${brand} | ${home.market}`, description: home.intro };
}

const featuredCategoryIds = new Set(["moving", "cleaning", "aircon", "handyman", "assembly", "delivery"]);
const featuredCategories = CATEGORIES.filter((category) => featuredCategoryIds.has(category.id));
const stepIcons = ["plus", "list", "check"];

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale);
  const h = dict.home;
  const browse = `/${locale}/tasks`;
  const post = `${browse}/new`;
  const isDemo = process.env.NEXT_PUBLIC_READ_ONLY_DEMO === "true";
  const fresh = (await listTasks())
    .filter((task) => task.status === "open")
    .sort((a, b) => b.postedAt.localeCompare(a.postedAt))
    .slice(0, 3);

  return (
    <main className="home">
      <section className="home__top" aria-labelledby="home-title">
        <div className="home__intro">
          <p className="home__market"><Icon name="pin" size={17} />{h.market}</p>
          <h1 className="home__title" id="home-title">
            {h.headline} <em>{h.headlineAccent}</em>
          </h1>
          <p className="home__intro-copy">{h.intro}</p>
          <div className="home__actions">
            {isDemo ? (
              <Link href={browse} className="button">{dict.nav.browse}<Icon name="arrowRight" size={18} /></Link>
            ) : (
              <>
                <Link href={post} className="button">{dict.nav.post}<Icon name="arrowRight" size={18} /></Link>
                <Link href={browse} className="button button--ghost">{dict.nav.browse}</Link>
              </>
            )}
          </div>
          <HomeSearch locale={locale} />
        </div>
        <div className="home__photo">
          {/* A static image keeps the hero available in the GitHub Pages export. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assetUrl("/marketplace-home.webp")} alt="" width={1000} height={667} fetchPriority="high" />
        </div>
      </section>

      <section className="home__block" aria-labelledby="categories-h">
        <div className="home__row">
          <h2 id="categories-h">{h.categoriesTitle}</h2>
          <Link href={browse} className="home__link">{h.allCategories}<Icon name="arrowRight" size={17} /></Link>
        </div>
        <ul className="home-categories">
          {featuredCategories.map((category) => (
            <li key={category.id}>
              <Link href={`${browse}?category=${category.id}`} className="home-categories__item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="home-categories__photo"
                  src={assetUrl(`/category-photos/${category.id}.webp`)}
                  alt=""
                  width={480}
                  height={360}
                  loading="lazy"
                  decoding="async"
                />
                <span className="home-categories__label">{categoryLabel(category, locale)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {fresh.length > 0 && (
        <section className="home__block" aria-labelledby="fresh-h">
          <div className="home__row">
            <h2 id="fresh-h">{h.recentTitle}</h2>
            <Link href={browse} className="home__link">{h.recentAll}<Icon name="arrowRight" size={17} /></Link>
          </div>
          <div className="home__tasks">
            {fresh.map((task) => <TaskCard key={task.id} task={task} locale={locale} dict={dict} active={false} />)}
          </div>
        </section>
      )}

      <section className="home__block" aria-labelledby="how-h">
        <div className="home__steps">
          <h2 id="how-h">{h.howTitle}</h2>
          <ol className="how">
            {h.how.map((step, index) => (
              <li key={step.h}>
                <span className="how__icon"><Icon name={stepIcons[index]} size={23} /></span>
                <div>
                  <strong>{step.h}</strong>
                  <p>{step.p}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {!isDemo && (
        <section className="home__block" aria-labelledby="quick-h">
          <h2 id="quick-h">{h.quickTitle}</h2>
          <p className="home__sub">{h.quickSub}</p>
          <ul className="quick">
            {h.ideas.map((idea) => (
              <li key={idea.title}>
                <Link
                  href={`${post}?title=${encodeURIComponent(idea.title)}&category=${idea.category}`}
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
      )}
    </main>
  );
}
