import TaskTabs from "@/components/TaskTabs";
import type { OfferView, QuestionView } from "@/lib/repository";
import type { Locale, TaskListItem } from "@/lib/types";

/** Offers and questions as plain lists, with no forms. */
export default function TaskThreads({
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
  return <TaskTabs offers={offers} questions={questions} locale={locale} taskLang={task.lang} />;
}
