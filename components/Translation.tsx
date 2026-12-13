"use client";

import { createContext, useContext, useState } from "react";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

interface Texts {
  title: string;
  description: string;
}

interface Ctx {
  locale: Locale;
  /** Language the poster wrote the task in. */
  taskLang: Locale;
  original: Texts;
  translated: Texts | null;
  showOriginal: boolean;
  toggle: () => void;
}

const TranslationContext = createContext<Ctx | null>(null);

function useTranslation(): Ctx {
  const ctx = useContext(TranslationContext);
  if (!ctx) throw new Error("Wrap in TranslationProvider");
  return ctx;
}

export function TranslationProvider({
  locale, taskLang, original, translated, children,
}: {
  locale: Locale;
  taskLang: Locale;
  original: Texts;
  translated: Texts | null;
  children: React.ReactNode;
}) {
  const [showOriginal, setShowOriginal] = useState(false);
  return (
    <TranslationContext.Provider
      value={{ locale, taskLang, original, translated, showOriginal, toggle: () => setShowOriginal((v) => !v) }}
    >
      {children}
    </TranslationContext.Provider>
  );
}

function current(ctx: Ctx): { texts: Texts; lang: Locale } {
  if (ctx.translated && !ctx.showOriginal) return { texts: ctx.translated, lang: ctx.locale };
  return { texts: ctx.original, lang: ctx.taskLang };
}

export function TaskTitle() {
  const ctx = useTranslation();
  const { texts, lang } = current(ctx);
  return <h1 className="detail__title" lang={lang}>{texts.title}</h1>;
}

export function TaskDescription() {
  const ctx = useTranslation();
  const { texts, lang } = current(ctx);
  return <p className="detail__description" lang={lang}>{texts.description}</p>;
}

/** A small bar under the title when a translation exists, with a switch back to the original. */
export function TranslationNotice() {
  const ctx = useTranslation();
  if (!ctx.translated) return null;
  const t = getDict(ctx.locale).task;
  const label = ctx.taskLang === "zh-HK" ? t.translatedFromZh : t.translatedFromEn;
  return (
    <p className="translation-note">
      <span>{ctx.showOriginal ? t.showingOriginal : label}</span>
      <button type="button" className="link-button" onClick={ctx.toggle}>
        {ctx.showOriginal ? t.showTranslation : t.showOriginal}
      </button>
    </p>
  );
}
