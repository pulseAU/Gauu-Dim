"use client";

import { useActionState } from "react";
import { saveNameAction } from "@/app/[locale]/auth-actions";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export default function NameForm({ locale, next, initial = "" }: { locale: Locale; next: string; initial?: string }) {
  const t = getDict(locale).auth;
  const [state, action, pending] = useActionState(saveNameAction, {} as { error?: boolean });
  return (
    <form action={action} className="form" noValidate>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="next" value={next} />
      <label className="field">
        <span>{t.nameLabel}</span>
        <input name="name" placeholder={t.namePlaceholder} defaultValue={initial} maxLength={30} autoComplete="given-name" autoFocus={!initial} required />
      </label>
      {state.error && <p className="form__error" role="alert">{t.nameInvalid}</p>}
      <button className="button" type="submit" disabled={pending}>{pending ? t.saving : t.save}</button>
    </form>
  );
}
