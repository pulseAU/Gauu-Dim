import Link from "next/link";
import Icon from "./Icon";
import { statusText, timeOfDayText, timingText } from "./TaskMeta";
import { CATEGORIES, categoryById, districtById } from "@/lib/reference";
import { assetUrl } from "@/lib/assets";
import { categoryLabel, districtLabel, formatHKD } from "@/lib/format";
import { localizedText } from "@/lib/localize";
import type { Dict } from "@/lib/i18n";
import type { Locale, TaskListItem } from "@/lib/types";

interface Props {
  task: TaskListItem;
  locale: Locale;
  dict: Dict;
  active: boolean;
  onHover?: (id: string | null) => void;
}

/** A photo first tile. Tasks without a photo get a soft colour block with the category icon. */
export default function TaskCard({ task, locale, dict, active, onHover }: Props) {
  const category = categoryLabel(categoryById(task.categoryId), locale);
  const text = localizedText(task, locale);
  const place = task.remote ? dict.task.remote : districtLabel(districtById(task.districtId), locale);
  const hue = (Math.max(0, CATEGORIES.findIndex((c) => c.id === task.categoryId)) * 47) % 360;
  const photo = task.photos?.[0];

  return (
    <Link
      href={`/${locale}/tasks/${task.slug}`}
      id={`card-${task.id}`}
      className={`tile${active ? " tile--active" : ""}`}
      {...(onHover
        ? {
            onMouseEnter: () => onHover(task.id),
            onMouseLeave: () => onHover(null),
            onFocus: () => onHover(task.id),
            onBlur: () => onHover(null),
          }
        : {})}
    >
      <div className="tile__media" style={{ "--h": hue } as React.CSSProperties}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={assetUrl(photo)} alt="" loading="lazy" />
        ) : (
          <span className="tile__ph" aria-hidden="true"><Icon name={task.categoryId} size={44} /></span>
        )}
        <span className="tile__price">{formatHKD(task.budget, locale)}</span>
        {task.photos && task.photos.length > 1 ? (
          <span className="tile__count" title={dict.task.photos(task.photos.length)}>+{task.photos.length - 1}</span>
        ) : null}
      </div>
      <div className="tile__body">
        <span className="tile__cat">
          {category}
          {text.translated ? <span className="card__translated">{dict.task.translatedTag}</span> : null}
        </span>
        <h3 className="tile__title" lang={text.translated ? locale : task.lang}>{text.title}</h3>
        <p className="tile__meta"><Icon name="pin" size={15} /><span>{place}</span></p>
        <p className="tile__meta">
          <Icon name="calendar" size={15} />
          <span>
            {timingText(task, dict, locale)}
            {task.timeOfDay !== "anytime" ? `, ${timeOfDayText(task, dict)}` : ""}
          </span>
        </p>
        <div className="tile__foot">
          <span className={`status status--${task.status}`}>{statusText(task, dict)}</span>
          <span className="tile__offers">{dict.task.offers(task.offerCount)}</span>
        </div>
      </div>
    </Link>
  );
}
