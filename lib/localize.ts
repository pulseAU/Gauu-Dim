import type { Locale, Task } from "./types";

export interface LocalizedText {
  title: string;
  description: string;
  /** True when this is the translation, not what the poster wrote. */
  translated: boolean;
}

type Texty = Pick<Task, "lang" | "title" | "description" | "translations">;

/**
 * Text to show for a viewer reading the site in `locale`. If the poster wrote in
 * another language and a translation exists, show that. Otherwise show the original.
 */
export function localizedText(task: Texty, locale: Locale): LocalizedText {
  if (task.lang !== locale) {
    const tr = task.translations?.[locale];
    if (tr) return { title: tr.title, description: tr.description, translated: true };
  }
  return { title: task.title, description: task.description, translated: false };
}

/** All the words a task can be found by, in both languages. */
export function searchText(task: Texty): string {
  const parts = [task.title, task.description];
  for (const t of Object.values(task.translations ?? {})) if (t) parts.push(t.title, t.description);
  return parts.join(" ").toLowerCase();
}
