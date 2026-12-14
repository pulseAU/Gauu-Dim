import Link from "next/link";
import ChatBox from "./ChatBox";
import ConfirmButton from "./ConfirmButton";
import OfferForm from "./OfferForm";
import {
  cancelTaskAction,
  completeTaskAction,
  withdrawOfferAction,
} from "@/app/[locale]/tasks/[slug]/live-actions";
import { getCurrentUser } from "@/lib/auth";
import { formatHKD } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import { getChat, type OfferView } from "@/lib/repository";
import type { Locale, TaskListItem } from "@/lib/types";

/**
 * What the person looking at a task can do right now. It depends on who they are
 * (the poster, someone who has offered, someone who hasn't, or nobody signed in)
 * and on where the task is (open, assigned, completed, cancelled).
 */
export default async function TaskPanel({
  task,
  offers,
  locale,
}: {
  task: TaskListItem;
  offers: OfferView[];
  locale: Locale;
}) {
  const t = getDict(locale).live;
  const user = await getCurrentUser();
  const here = `/${locale}/tasks/${task.slug}`;
  const isPoster = !!user && user.id === task.posterId;
  const myOffer = user ? offers.find((o) => o.taskerId === user.id) : undefined;
  const chosen = task.assignedOfferId ? offers.find((o) => o.id === task.assignedOfferId) : undefined;
  const iAmChosen = !!user && !!chosen && chosen.taskerId === user.id;
  const chat =
    user && (isPoster || iAmChosen) && (task.status === "assigned" || task.status === "completed")
      ? await getChat(task.id, user.id)
      : null;

  let body: React.ReactNode = null;

  if (isPoster) {
    body = (
      <div className="panel">
        {task.status === "open" ? <p>{t.offer.ownTask}</p> : null}
        {task.status === "assigned" ? <p>{t.manage.assignedNote}</p> : null}
        {task.status === "completed" ? <p>{t.manage.completedNote}</p> : null}
        {task.status === "cancelled" ? <p>{t.manage.cancelledNote}</p> : null}
        {task.status === "open" || task.status === "assigned" ? (
          <div className="panel__actions">
            {task.status === "assigned" ? (
              <ConfirmButton
                action={completeTaskAction}
                fields={{ taskId: task.id, locale }}
                label={t.manage.complete}
                question={t.manage.completeSure}
                yes={t.manage.yes}
                no={t.manage.no}
                variant="primary"
              />
            ) : null}
            <ConfirmButton
              action={cancelTaskAction}
              fields={{ taskId: task.id, locale }}
              label={t.manage.cancel}
              question={t.manage.cancelSure}
              yes={t.manage.yes}
              no={t.manage.no}
              variant="danger"
            />
          </div>
        ) : null}
      </div>
    );
  } else if (task.status === "open") {
    if (!user) {
      body = (
        <div className="offer-cta">
          <Link href={`/${locale}/login?next=${encodeURIComponent(here)}`} className="button">
            {t.offer.login}
          </Link>
        </div>
      );
    } else if (myOffer) {
      body = (
        <div className="panel">
          <p>
            {t.offer.yours}
            {myOffer.price ? ` ${t.offer.yourPrice} ${formatHKD(myOffer.price, locale)}.` : ""}
          </p>
          <div className="panel__actions">
            <ConfirmButton
              action={withdrawOfferAction}
              fields={{ taskId: task.id, offerId: myOffer.id, locale }}
              label={t.offer.withdraw}
              question={t.offer.withdraw + "?"}
              yes={t.manage.yes}
              no={t.manage.no}
              variant="ghost"
            />
          </div>
        </div>
      );
    } else {
      body = (
        <details className="offerbox">
          <summary className="button">{t.offer.title}</summary>
          <OfferForm taskId={task.id} locale={locale} budget={task.budget} />
        </details>
      );
    }
  } else if (iAmChosen) {
    body = (
      <div className="panel">
        <p>{task.status === "completed" ? t.manage.completedNote : t.offer.youWereChosen}</p>
      </div>
    );
  } else if (myOffer && task.status !== "cancelled") {
    body = (
      <div className="panel">
        <p>{t.offer.notChosen}</p>
      </div>
    );
  } else {
    body = (
      <div className="panel">
        <p>{task.status === "cancelled" ? t.manage.cancelledNote : t.offer.closed}</p>
      </div>
    );
  }

  return (
    <>
      {body}
      {chat && user ? (
        <ChatBox taskId={task.id} locale={locale} myId={user.id} otherName={chat.other.name} messages={chat.messages} />
      ) : null}
    </>
  );
}
