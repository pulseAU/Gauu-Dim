import { getDict } from "@/lib/i18n";
import type { OfferView } from "@/lib/repository";
import type { Locale, TaskListItem } from "@/lib/types";

/** The demo is read only, so the offer button is switched off. */
export default function TaskPanel({ locale }: { task: TaskListItem; offers: OfferView[]; locale: Locale }) {
  const dict = getDict(locale);
  return (
    <div className="offer-cta">
      <button type="button" className="button" disabled>
        {dict.task.makeOffer}
      </button>
      <p>{dict.task.makeOfferNote}</p>
    </div>
  );
}
