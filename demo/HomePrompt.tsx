"use client";

import { useState } from "react";
import Icon from "./Icon";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

const NOTE = {
  "zh-HK": "呢個展示版唔可以發佈任務。你可以睇下任務同地圖，完整版會有發佈功能。",
  en: "Posting isn't available in this demo. You can browse tasks and the map. The full version lets you post.",
} as const;

/** Home prompt for the static demo. It looks the same but shows a note instead of starting the posting flow. */
export default function HomePrompt({ locale }: { locale: Locale }) {
  const t = getDict(locale).home;
  const [title, setTitle] = useState("");
  const [shown, setShown] = useState(false);
  const show = () => setShown(true);

  return (
    <div className="prompt">
      <form className="prompt__form" onSubmit={(e) => { e.preventDefault(); show(); }}>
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
      {shown ? <p className="prompt__note" role="status">{NOTE[locale]}</p> : null}
      <ul className="chips" aria-label={t.promptLabel}>
        {t.ideas.map((idea) => (
          <li key={idea.title}>
            <button type="button" className="chip" onClick={() => { setTitle(idea.title); show(); }}>
              <Icon name={idea.category} size={20} />
              <span>{idea.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
