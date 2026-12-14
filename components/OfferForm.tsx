"use client";

import { useActionState } from "react";
import { makeOfferAction, type FormState } from "@/app/[locale]/tasks/[slug]/live-actions";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export default function OfferForm({ taskId, locale, budget }: { taskId: string; locale: Locale; budget: number }) {
  const t = getDict(locale).live;
  const [state, action, pending] = useActionState(makeOfferAction, {} as FormState);
  const err = state.error;
  return (
    <form action={action} className="offerform" noValidate>
      <h2>{t.offer.title}</h2>
      <input type="hidden" name="taskId" value={taskId} />
      <input type="hidden" name="locale" value={locale} />
      <label className="field">
        <span>{t.offer.messageLabel}</span>
        <textarea name="message" rows={4} maxLength={1000} defaultValue={state.values?.message} placeholder={t.offer.messagePlaceholder} required aria-invalid={err === "message"} />
        <small>{t.offer.messageHelp}</small>
      </label>
      {err === "message" ? <p className="form__error" role="alert">{t.errors.message}</p> : null}
      <div className="field-row">
        <label className="field">
          <span>{t.offer.priceLabel}</span>
          <input name="price" inputMode="numeric" defaultValue={state.values?.price} placeholder={String(budget)} maxLength={9} aria-invalid={err === "price"} />
          <small>{t.offer.priceHelp}</small>
        </label>
        <label className="field">
          <span>{t.offer.availabilityLabel}</span>
          <input name="availability" maxLength={100} defaultValue={state.values?.availability} placeholder={t.offer.availabilityPlaceholder} />
        </label>
      </div>
      {err === "price" ? <p className="form__error" role="alert">{t.errors.price}</p> : null}
      {err === "availability" ? <p className="form__error" role="alert">{t.errors.availability}</p> : null}
      {err && !["message", "price", "availability"].includes(err) ? (
        <p className="form__error" role="alert">{t.errors[err]}</p>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {pending ? t.offer.sending : t.offer.submit}
      </button>
    </form>
  );
}
