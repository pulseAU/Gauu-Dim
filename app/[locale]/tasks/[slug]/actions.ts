"use server";

import { isLocale } from "@/lib/i18n";
import {
  getTranslatableTask,
  releaseTranslationChars,
  reserveTranslationChars,
  saveTranslation,
} from "@/lib/repository";
import { getProvider, monthlyCharLimit } from "@/lib/translate/provider";

export type TranslateResult =
  | { ok: true; title: string; description: string }
  | { ok: false; error: "unavailable" | "not_found" | "same_language" | "too_long" | "limit" | "failed" };

const MAX_CHARS = 5000;

/**
 * Translates one task into the language the viewer is reading in, once, and keeps the result
 * so nobody pays for the same task twice. Anyone can ask, so the monthly character cap is
 * the guard against running up the bill.
 */
export async function translateTaskAction(taskId: unknown, target: unknown): Promise<TranslateResult> {
  if (typeof taskId !== "string" || typeof target !== "string" || !isLocale(target)) {
    return { ok: false, error: "not_found" };
  }
  const provider = getProvider();
  if (!provider) return { ok: false, error: "unavailable" };

  const task = await getTranslatableTask(taskId);
  if (!task) return { ok: false, error: "not_found" };
  if (task.lang === target) return { ok: false, error: "same_language" };

  const existing = task.translations?.[target];
  if (existing) return { ok: true, ...existing };

  const chars = task.title.length + task.description.length;
  if (chars > MAX_CHARS) return { ok: false, error: "too_long" };
  if (!(await reserveTranslationChars(chars, monthlyCharLimit()))) return { ok: false, error: "limit" };

  try {
    const [title, description] = await provider.translate([task.title, task.description], task.lang, target);
    await saveTranslation(task.id, target, title, description);
    // If someone else saved first, show what is stored so everybody sees the same text.
    const saved = (await getTranslatableTask(task.id))?.translations?.[target];
    return { ok: true, ...(saved ?? { title, description }) };
  } catch (err) {
    await releaseTranslationChars(chars);
    console.error("Translation failed:", err instanceof Error ? err.message : "unknown error");
    return { ok: false, error: "failed" };
  }
}
