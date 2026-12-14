"use client";

import { useActionState, useEffect, useRef } from "react";
import { getDict } from "@/lib/i18n";
import type { FormState } from "@/app/[locale]/tasks/[slug]/live-actions";
import type { Locale } from "@/lib/types";

/**
 * One text box and a send button, used for questions, replies and chat messages.
 * The server action is passed in from a server component.
 */
export default function TextForm({
  action,
  fields,
  locale,
  placeholder,
  submit,
  rows = 2,
  maxLength = 500,
  compact = false,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  fields: Record<string, string>;
  locale: Locale;
  placeholder: string;
  submit: string;
  rows?: number;
  maxLength?: number;
  compact?: boolean;
}) {
  const errors = getDict(locale).live.errors;
  const [state, formAction, pending] = useActionState(action, {} as FormState);
  const ref = useRef<HTMLFormElement>(null);

  // Clear the box after a successful send. (React also resets uncontrolled forms after an action.)
  useEffect(() => {
    if (state.done) ref.current?.reset();
  }, [state.done]);

  return (
    <form ref={ref} action={formAction} className={compact ? "textform textform--compact" : "textform"}>
      <input type="hidden" name="locale" value={locale} />
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <textarea name="text" defaultValue={state.values?.text} rows={rows} maxLength={maxLength} placeholder={placeholder} aria-label={placeholder} required />
      <button className="button button--small" type="submit" disabled={pending}>
        {submit}
      </button>
      {state.error ? (
        <p className="form__error textform__error" role="alert">
          {errors[state.error]}
        </p>
      ) : null}
    </form>
  );
}
