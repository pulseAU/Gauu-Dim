import Link from "next/link";
import ConfirmButton from "./ConfirmButton";
import TaskTabs from "./TaskTabs";
import TextForm from "./TextForm";
import { acceptOfferAction, askQuestionAction, replyQuestionAction } from "@/app/[locale]/tasks/[slug]/live-actions";
import { getCurrentUser } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import type { OfferView, QuestionView } from "@/lib/repository";
import type { Locale, TaskListItem } from "@/lib/types";

/** The offers and questions lists, plus the buttons and forms that belong to the person viewing them. */
export default async function TaskThreads({
  task,
  offers,
  questions,
  locale,
}: {
  task: TaskListItem;
  offers: OfferView[];
  questions: QuestionView[];
  locale: Locale;
}) {
  const t = getDict(locale).live;
  const user = await getCurrentUser();
  const isPoster = !!user && user.id === task.posterId;
  const here = `/${locale}/tasks/${task.slug}`;

  const offerSlots: Record<string, React.ReactNode> = {};
  for (const o of offers) {
    if (task.assignedOfferId === o.id) {
      offerSlots[o.id] = <span className="badge badge--ok">{t.manage.accepted}</span>;
    } else if (isPoster && task.status === "open") {
      offerSlots[o.id] = (
        <ConfirmButton
          action={acceptOfferAction}
          fields={{ taskId: task.id, offerId: o.id, locale }}
          label={t.manage.accept}
          question={t.manage.acceptSure}
          yes={t.manage.yes}
          no={t.manage.no}
          variant="primary"
        />
      );
    }
  }

  const questionSlots: Record<string, React.ReactNode> = {};
  if (isPoster && task.status !== "cancelled") {
    for (const q of questions) {
      if (!q.reply) {
        questionSlots[q.id] = (
          <TextForm
            action={replyQuestionAction}
            fields={{ taskId: task.id, questionId: q.id }}
            locale={locale}
            placeholder={t.qa.replyPlaceholder}
            submit={t.qa.replySend}
            compact
          />
        );
      }
    }
  }

  let askSlot: React.ReactNode = null;
  if (task.status !== "open") {
    askSlot = <p className="form__note">{t.qa.closedNote}</p>;
  } else if (!isPoster) {
    askSlot = user ? (
      <div className="askbox">
        <h3>{t.qa.askTitle}</h3>
        <TextForm
          action={askQuestionAction}
          fields={{ taskId: task.id }}
          locale={locale}
          placeholder={t.qa.askPlaceholder}
          submit={t.qa.ask}
        />
        <p className="form__note">{t.qa.publicNote}</p>
      </div>
    ) : (
      <p>
        <Link href={`/${locale}/login?next=${encodeURIComponent(here)}`} className="link-button">
          {t.qa.loginToAsk}
        </Link>
      </p>
    );
  }

  return (
    <TaskTabs
      offers={offers}
      questions={questions}
      locale={locale}
      taskLang={task.lang}
      offerSlots={offerSlots}
      questionSlots={questionSlots}
      askSlot={askSlot}
    />
  );
}
