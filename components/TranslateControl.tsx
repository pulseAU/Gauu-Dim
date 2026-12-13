import { translationEnabled } from "@/lib/translate/provider";
import type { Locale } from "@/lib/types";
import TranslateButton from "./TranslateButton";

/** Shows the Translate button only when a service is configured and it would help the reader. */
export default function TranslateControl({
  taskId, taskLang, locale, hasTranslation,
}: {
  taskId: string;
  taskLang: Locale;
  locale: Locale;
  hasTranslation: boolean;
}) {
  if (taskLang === locale || hasTranslation || !translationEnabled()) return null;
  return <TranslateButton taskId={taskId} />;
}
