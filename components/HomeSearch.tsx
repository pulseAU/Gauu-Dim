"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Icon from "./Icon";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

/** Search box on the home screen. Hands the words to the browse page. */
export default function HomeSearch({ locale }: { locale: Locale }) {
  const t = getDict(locale).home;
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      className="hsearch"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const text = q.trim();
        router.push(`/${locale}/tasks${text ? `?q=${encodeURIComponent(text)}` : ""}`);
      }}
    >
      <Icon name="search" size={22} />
      <input
        className="hsearch__input"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t.searchPlaceholder}
        aria-label={t.searchLabel}
        maxLength={80}
        autoComplete="off"
      />
    </form>
  );
}
