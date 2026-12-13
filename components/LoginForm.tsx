"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/[locale]/auth-actions";
import { formatHkPhone } from "@/lib/phone";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

const initial: LoginState = { step: "phone" };

export default function LoginForm({ locale, next }: { locale: Locale; next: string }) {
  const t = getDict(locale).auth;
  const [state, action, pending] = useActionState(loginAction, initial);
  const error = state.error ? t.errors[state.error] : null;

  if (state.step === "code" && state.phone) {
    return (
      <form action={action} className="form" noValidate>
        <input type="hidden" name="intent" value="verify" />
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="phone" value={state.phone} />
        <p className="form__note">{t.codeSent(`+852 ${formatHkPhone(state.phone)}`)}</p>
        {state.devCode && <p className="form__dev">{t.devCodeNote(state.devCode)}</p>}
        <label className="field">
          <span>{t.codeLabel}</span>
          <input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]*" autoFocus required />
        </label>
        {error && <p className="form__error" role="alert">{error}</p>}
        <button className="button" type="submit" disabled={pending}>{pending ? t.verifying : t.verify}</button>
        <a className="link-button" href={`/${locale}/login?next=${encodeURIComponent(next)}`}>{t.changeNumber}</a>
      </form>
    );
  }

  return (
    <form action={action} className="form" noValidate>
      <input type="hidden" name="intent" value="request" />
      <input type="hidden" name="locale" value={locale} />
      <label className="field">
        <span>{t.phoneLabel}</span>
        <div className="phone-input">
          <span className="phone-input__prefix">+852</span>
          <input name="phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder={t.phonePlaceholder} autoFocus required />
        </div>
      </label>
      {error && <p className="form__error" role="alert">{error}</p>}
      <button className="button" type="submit" disabled={pending}>{pending ? t.sending : t.sendCode}</button>
    </form>
  );
}
