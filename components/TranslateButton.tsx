"use client";

import { useState, useTransition } from "react";
import { translateTaskAction } from "@/app/[locale]/tasks/[slug]/actions";
import { getDict } from "@/lib/i18n";
import { useTranslation } from "./Translation";

/** "Translate" button for a task nobody has translated into this language yet. */
export default function TranslateButton({ taskId }: { taskId: string }) {
  const ctx = useTranslation();
  const t = getDict(ctx.locale).task;
  const [pending, start] = useTransition();
  const [error, setError] = useState<keyof typeof t.translateErrors | null>(null);

  if (ctx.translated) return null;

  return (
    <div className="translation-note translation-note--ask">
      <button
        type="button"
        className="link-button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            const res = await translateTaskAction(taskId, ctx.locale);
            if (res.ok) ctx.setTranslated({ title: res.title, description: res.description });
            else if (res.error in t.translateErrors) setError(res.error as keyof typeof t.translateErrors);
            else setError("failed");
          })
        }
      >
        {pending ? t.translating : t.translate}
      </button>
      <small>{t.translateNote}</small>
      {error ? <p role="alert" className="translation-note__error">{t.translateErrors[error]}</p> : null}
    </div>
  );
}
