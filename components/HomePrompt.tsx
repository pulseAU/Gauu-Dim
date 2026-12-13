"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Icon from "./Icon";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

/** The "what do you need done" box on the home screen. It hands the title to the posting flow. */
export default function HomePrompt({ locale }: { locale: Locale }) {
  const t = getDict(locale).home;
  const router = useRouter();
  const [title, setTitle] = useState("");

  function go(text: string, category?: string) {
    const params = new URLSearchParams();
    if (text.trim()) params.set("title", text.trim().slice(0, 100));
    if (category) params.set("category", category);
    const qs = params.toString();
    router.push(`/${locale}/tasks/new${qs ? `?${qs}` : ""}`);
  }

  return (
    <div className="prompt">
      <form
        className="prompt__form"
        onSubmit={(e) => {
          e.preventDefault();
          go(title);
        }}
      >
        <label className="sr-only" htmlFor="home-title">{t.promptLabel}</label>
        <input
          id="home-title"
          className="prompt__input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t.promptPlaceholder}
          maxLength={100}
          autoComplete="off"
        />
        <button type="submit" className="prompt__button">
          <span>{t.getOffers}</span>
          <Icon name="arrowRight" size={22} />
        </button>
      </form>
      <ul className="chips" aria-label={t.promptLabel}>
        {t.ideas.map((idea) => (
          <li key={idea.title}>
            <button type="button" className="chip" onClick={() => go(idea.title, idea.category)}>
              <Icon name={idea.category} size={20} />
              <span>{idea.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
