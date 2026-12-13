"use client";

import { useState, useTransition } from "react";
import { createTaskAction } from "@/app/[locale]/tasks/new/actions";
import { getDict } from "@/lib/i18n";
import { CATEGORIES, DISTRICTS } from "@/lib/reference";
import {
  BUDGET_MAX, BUDGET_MIN, emptyInput, hkToday, validatePostTask, FIELD_STEP,
  type PostTaskField, type PostTaskInput,
} from "@/lib/post-task";
import type { Locale, TimeOfDay, TimingType } from "@/lib/types";

const TIMES: TimeOfDay[] = ["anytime", "morning", "afternoon", "evening"];

export default function PostTaskWizard({ locale }: { locale: Locale }) {
  const dict = getDict(locale);
  const t = dict.post;
  const [step, setStep] = useState(0);
  const [input, setInput] = useState<PostTaskInput>(() => emptyInput(locale));
  const [shown, setShown] = useState<Partial<Record<PostTaskField, true>>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const set = <K extends keyof PostTaskInput>(key: K, value: PostTaskInput[K]) =>
    setInput((prev) => ({ ...prev, [key]: value }));

  const errorText: Record<PostTaskField, string> = {
    title: t.errors.title, category: t.errors.category, date: t.errors.date, district: t.errors.district,
    details: t.errors.details, budget: t.errors.budget, floor: t.errors.floor,
  };

  function stepErrors(forStep: number) {
    const all = validatePostTask(input);
    return (Object.keys(all) as PostTaskField[]).filter((f) => FIELD_STEP[f] === forStep);
  }

  function next() {
    const bad = stepErrors(step);
    if (bad.length) {
      setShown((prev) => ({ ...prev, ...Object.fromEntries(bad.map((f) => [f, true])) }));
      return;
    }
    setBanner(null);
    setStep(step + 1);
  }

  function submit() {
    const bad = stepErrors(3);
    if (bad.length) {
      setShown((prev) => ({ ...prev, ...Object.fromEntries(bad.map((f) => [f, true])) }));
      return;
    }
    setBanner(null);
    start(async () => {
      const result = await createTaskAction(locale, input);
      // A successful post redirects, so we only get here when something needs fixing.
      if (!result) return;
      if (result.errors) {
        setShown((prev) => ({ ...prev, ...result.errors }));
        setStep(result.step ?? 0);
      } else if (result.limit) setBanner(t.errors.limit);
      else setBanner(t.errors.generic);
    });
  }

  const err = (f: PostTaskField) =>
    shown[f] && validatePostTask(input)[f] ? <p className="form__error" role="alert">{errorText[f]}</p> : null;

  const today = hkToday();

  return (
    <div className="wizard">
      <ol className="wizard__steps" aria-label={t.stepOf(step + 1, t.steps.length)}>
        {t.steps.map((label, i) => (
          <li key={label} className={i === step ? "is-on" : i < step ? "is-done" : ""} aria-current={i === step ? "step" : undefined}>
            <span className="wizard__num">{i + 1}</span>
            <span className="wizard__label">{label}</span>
          </li>
        ))}
      </ol>

      <form
        className="form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (step < 3) next();
          else submit();
        }}
      >
        {step === 0 && (
          <>
            <label className="field">
              <span>{t.titleLabel}</span>
              <input value={input.title} onChange={(e) => set("title", e.target.value)} maxLength={100} autoFocus />
              <small>{t.titleHint}</small>
              {err("title")}
            </label>

            <label className="field">
              <span>{t.categoryLabel}</span>
              <select value={input.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
                <option value="">{t.chooseCategory}</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{locale === "zh-HK" ? c.zh : c.en}</option>
                ))}
              </select>
              {err("category")}
            </label>

            <fieldset className="field">
              <legend>{t.timingLabel}</legend>
              <div className="choice-row">
                {([["on", t.timingOn], ["before", t.timingBefore], ["flexible", t.timingFlexible]] as [TimingType, string][]).map(
                  ([value, label]) => (
                    <label key={value} className={`choice ${input.timingType === value ? "is-on" : ""}`}>
                      <input type="radio" name="timing" checked={input.timingType === value} onChange={() => set("timingType", value)} />
                      {label}
                    </label>
                  ),
                )}
              </div>
            </fieldset>

            {input.timingType !== "flexible" && (
              <div className="field-row">
                <label className="field">
                  <span>{t.dateLabel}</span>
                  <input type="date" min={today} value={input.date} onChange={(e) => set("date", e.target.value)} />
                  {err("date")}
                </label>
                <label className="field">
                  <span>{t.timeOfDayLabel}</span>
                  <select value={input.timeOfDay} onChange={(e) => set("timeOfDay", e.target.value as TimeOfDay)}>
                    {TIMES.map((x) => (
                      <option key={x} value={x}>{dict.task[x]}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </>
        )}

        {step === 1 && (
          <>
            <label className="check">
              <input type="checkbox" checked={input.remote} onChange={(e) => set("remote", e.target.checked)} />
              <span>{t.remoteLabel}</span>
            </label>

            {!input.remote && (
              <>
                <label className="field">
                  <span>{t.districtLabel}</span>
                  <select value={input.districtId} onChange={(e) => set("districtId", e.target.value)}>
                    <option value="">{t.chooseDistrict}</option>
                    {DISTRICTS.map((d) => (
                      <option key={d.id} value={d.id}>{locale === "zh-HK" ? d.zh : d.en}</option>
                    ))}
                  </select>
                  {err("district")}
                </label>

                <label className="field">
                  <span>{t.landmarkLabel}</span>
                  <input value={input.landmark} onChange={(e) => set("landmark", e.target.value)} maxLength={60} />
                  <small>{t.landmarkHint}</small>
                </label>

                <fieldset className="field">
                  <legend>{t.accessTitle}</legend>
                  <small>{t.accessHint}</small>
                  <div className="field-row field-row--3">
                    <label className="field">
                      <span>{t.floorLabel}</span>
                      <input inputMode="numeric" value={input.floor} onChange={(e) => set("floor", e.target.value.replace(/\D/g, "").slice(0, 3))} />
                      {err("floor")}
                    </label>
                    <label className="field">
                      <span>{t.liftLabel}</span>
                      <select value={input.lift} onChange={(e) => set("lift", e.target.value as PostTaskInput["lift"])}>
                        <option value="">{t.unknown}</option>
                        <option value="yes">{t.yes}</option>
                        <option value="no">{t.no}</option>
                      </select>
                    </label>
                    <label className="field">
                      <span>{t.loadingBayLabel}</span>
                      <select value={input.loadingBay} onChange={(e) => set("loadingBay", e.target.value as PostTaskInput["loadingBay"])}>
                        <option value="">{t.unknown}</option>
                        <option value="yes">{t.yes}</option>
                        <option value="no">{t.no}</option>
                      </select>
                    </label>
                  </div>
                </fieldset>
              </>
            )}
          </>
        )}

        {step === 2 && (
          <label className="field">
            <span>{t.detailsLabel}</span>
            <textarea rows={7} value={input.description} onChange={(e) => set("description", e.target.value)} maxLength={2000} autoFocus />
            <small>{t.detailsHint}</small>
            {err("details")}
          </label>
        )}

        {step === 3 && (
          <>
            <label className="field">
              <span>{t.budgetLabel}</span>
              <div className="phone-input">
                <span className="phone-input__prefix">HK$</span>
                <input
                  inputMode="numeric"
                  value={input.budget}
                  onChange={(e) => set("budget", e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder={`${BUDGET_MIN} - ${BUDGET_MAX.toLocaleString("en-HK")}`}
                  autoFocus
                />
              </div>
              <small>{t.budgetHint}</small>
              {err("budget")}
            </label>
            <p className="form__note">{t.budgetNote}</p>
          </>
        )}

        {banner && <p className="form__error" role="alert">{banner}</p>}
        {step === 3 && <p className="form__dev">{t.devNote}</p>}

        <div className="wizard__nav">
          {step > 0 ? (
            <button type="button" className="button button--ghost" onClick={() => setStep(step - 1)} disabled={pending}>
              {t.back}
            </button>
          ) : (
            <span />
          )}
          <button type="submit" className="button" disabled={pending}>
            {step < 3 ? t.next : pending ? t.posting : t.submit}
          </button>
        </div>
      </form>
    </div>
  );
}
