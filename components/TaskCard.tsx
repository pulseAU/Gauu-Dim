import Link from "next/link";
import Avatar from "./Avatar";
import Icon from "./Icon";
import { statusText, timeOfDayText, timingText } from "./TaskMeta";
import { categoryById, districtById } from "@/lib/reference";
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

export default function TaskCard({ task, locale, dict, active, onHover }: Props) {
  const category = categoryLabel(categoryById(task.categoryId), locale);
  const text = localizedText(task, locale);
  const place = task.remote ? dict.task.remote : `${districtLabel(districtById(task.districtId), locale)}`;

  return (
    <Link
      href={`/${locale}/tasks/${task.slug}`}
      id={`card-${task.id}`}
      className={`card${active ? " card--active" : ""}`}
      {...(onHover
        ? {
            onMouseEnter: () => onHover(task.id),
            onMouseLeave: () => onHover(null),
            onFocus: () => onHover(task.id),
            onBlur: () => onHover(null),
          }
        : {})}
    >
      <div className="card__top">
        <h3 className="card__title" lang={text.translated ? locale : task.lang}>
          {text.title}
        </h3>
        <span className="card__price">{formatHKD(task.budget, locale)}</span>
      </div>
      <div className="card__body">
      <ul className="card__facts">
        <li>
          <span className="card__category">{category}</span>
          {text.translated ? <span className="card__translated">{dict.task.translatedTag}</span> : null}
        </li>
        <li className="card__fact"><Icon name="pin" size={16} />{place}</li>
        <li className="card__fact">
          <Icon name="calendar" size={16} />
          {timingText(task, dict, locale)}
          {task.timeOfDay !== "anytime" ? `, ${timeOfDayText(task, dict)}` : ""}
        </li>
      </ul>
      {task.photos?.length ? (
        <div className="card__thumb" title={dict.task.photos(task.photos.length)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assetUrl(task.photos[0])} alt="" loading="lazy" />
          {task.photos.length > 1 ? <span className="card__thumb-count">+{task.photos.length - 1}</span> : null}
        </div>
      ) : null}
      </div>
      <div className="card__bottom">
        <span className={`status status--${task.status}`}>{statusText(task, dict)}</span>
        <span className="card__offers">{dict.task.offers(task.offerCount)}</span>
        <Avatar name={task.poster.name} size={28} />
      </div>
    </Link>
  );
}
