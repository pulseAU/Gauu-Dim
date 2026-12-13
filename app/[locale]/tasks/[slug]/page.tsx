import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Avatar from "@/components/Avatar";
import TaskMapLoader from "@/components/TaskMapLoader";
import PhotoGallery from "@/components/PhotoGallery";
import TaskTabs from "@/components/TaskTabs";
import TranslateControl from "@/components/TranslateControl";
import { TaskDescription, TaskTitle, TranslationNotice, TranslationProvider } from "@/components/Translation";
import { statusText, timeOfDayText, timingText } from "@/components/TaskMeta";
import { categoryById, districtById } from "@/lib/reference";
import { categoryLabel, districtLabel, formatHKD, formatRelative } from "@/lib/format";
import { getDict, isLocale } from "@/lib/i18n";
import { localizedText } from "@/lib/localize";
import { getTaskDetail } from "@/lib/repository";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const detail = await getTaskDetail(slug);
  if (!detail) return { title: getDict(locale).task.notFound };
  return { title: `${localizedText(detail.task, locale).title} - ${formatHKD(detail.task.budget, locale)}` };
}

export default async function TaskPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const detail = await getTaskDetail(slug);
  if (!detail) notFound();

  const dict = getDict(locale);
  const { task, offers, questions } = detail;
  const category = categoryLabel(categoryById(task.categoryId), locale);
  const district = districtLabel(districtById(task.districtId), locale);
  const access = task.access;

  const translatedText = task.lang !== locale ? task.translations?.[locale] ?? null : null;

  return (
    <main className="detail">
      <TranslationProvider
        locale={locale}
        taskLang={task.lang}
        original={{ title: task.title, description: task.description }}
        translated={translatedText}
      >
      <div className="detail__main">
        <Link href={`/${locale}/tasks`} className="back-link">
          {dict.task.back}
        </Link>

        <div className="detail__status">
          <span className={`status status--${task.status}`}>{statusText(task, dict)}</span>
          <span className="detail__category">{category}</span>
        </div>

        <TaskTitle />
        <TranslationNotice />
        <TranslateControl taskId={task.id} taskLang={task.lang} locale={locale} hasTranslation={!!translatedText} />

        <dl className="facts">
          <div>
            <dt>{dict.task.postedBy}</dt>
            <dd className="facts__poster">
              <Avatar name={task.poster.name} size={32} />
              <span>
                {task.poster.name}
                <small>{formatRelative(task.postedAt, locale)}</small>
              </span>
            </dd>
          </div>
          <div>
            <dt>{dict.task.location}</dt>
            <dd>
              {task.remote ? dict.task.remote : (task.area ? `${district}, ${task.area}` : district)}
              {task.remote ? null : <small>{dict.task.addressNote}</small>}
            </dd>
          </div>
          <div>
            <dt>{dict.task.toBeDoneOn}</dt>
            <dd>
              {timingText(task, dict, locale)}
              {task.timeOfDay !== "anytime" ? `, ${timeOfDayText(task, dict)}` : ""}
            </dd>
          </div>
          <div>
            <dt>{dict.task.budget}</dt>
            <dd className="facts__budget">{formatHKD(task.budget, locale)}</dd>
          </div>
        </dl>

        <div className="offer-cta">
          <button type="button" className="button" disabled>
            {dict.task.makeOffer}
          </button>
          <p>{dict.task.makeOfferNote}</p>
        </div>

        <section className="detail__section">
          <h2>{dict.task.details}</h2>
          <TaskDescription />
        </section>

        {task.photos?.length ? (
          <section className="detail__section">
            <h2>{dict.task.photos(task.photos.length)}</h2>
            <PhotoGallery photos={task.photos} locale={locale} label={category} />
          </section>
        ) : null}

        {access ? (
          <section className="detail__section">
            <h2>{dict.task.access}</h2>
            <ul className="access-list">
              {access.floor !== undefined ? <li>{dict.task.floor(access.floor)}</li> : null}
              {access.lift !== undefined ? <li>{access.lift ? dict.task.lift : dict.task.noLift}</li> : null}
              {access.loadingBay !== undefined ? (
                <li>{access.loadingBay ? dict.task.loadingBay : dict.task.noLoadingBay}</li>
              ) : null}
            </ul>
          </section>
        ) : null}

        <TaskTabs offers={offers} questions={questions} locale={locale} taskLang={task.lang} />
      </div>
      </TranslationProvider>

      {task.remote ? null : (
        <aside className="detail__map" aria-label={dict.browse.showMap}>
          <TaskMapLoader
            points={[{ id: task.id, lat: task.lat, lng: task.lng, label: formatHKD(task.budget, locale) }]}
            activeId={task.id}
            fit={false}
            zoom={14}
            ariaLabel={dict.browse.showMap}
          />
          <p className="map-note">{dict.browse.mapNote}</p>
        </aside>
      )}
    </main>
  );
}
