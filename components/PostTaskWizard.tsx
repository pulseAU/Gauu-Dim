"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import Icon from "./Icon";
import { createTaskAction } from "@/app/[locale]/tasks/new/actions";
import { categoryLabel, districtLabel, formatDate, formatHKD } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import { CATEGORIES, DISTRICTS, categoryById, districtById } from "@/lib/reference";
import {
  BUDGET_MAX, BUDGET_MIN, FIELD_STEP, WIZARD_SCREENS, emptyInput, hkToday, validatePostTask,
  type PostTaskField, type PostTaskInput,
} from "@/lib/post-task";
import type { Locale, TimeOfDay, TimingType } from "@/lib/types";

const TIMES: TimeOfDay[] = ["anytime", "morning", "afternoon", "evening"];
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

const STEP_TITLE = 0, STEP_CATEGORY = 1, STEP_WHEN = 2, STEP_WHERE = 3, STEP_DETAILS = 4, STEP_BUDGET = 5, STEP_REVIEW = 6;

/** One question per screen, like a phone app. Works the same on a wide screen, in a centred card. */
export default function PostTaskWizard({
  locale, initialTitle = "", initialCategory = "",
}: {
  locale: Locale;
  initialTitle?: string;
  initialCategory?: string;
}) {
  const dict = getDict(locale);
  const t = dict.post;
  const w = dict.wiz;

  const [input, setInput] = useState<PostTaskInput>(() => ({
    ...emptyInput(locale),
    title: initialTitle.slice(0, 100),
    categoryId: CATEGORIES.some((c) => c.id === initialCategory) ? initialCategory : "",
  }));
  // Coming from an idea chip on the home screen, the title and category are already known.
  const [step, setStep] = useState(() => {
    const first = validatePostTask({ ...emptyInput(locale), title: initialTitle, categoryId: initialCategory });
    return !first.title && !first.category ? STEP_WHEN : STEP_TITLE;
  });
  const [timingChosen, setTimingChosen] = useState(false);
  const [shown, setShown] = useState<Partial<Record<PostTaskField, true>>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const set = <K extends keyof PostTaskInput>(key: K, value: PostTaskInput[K]) =>
    setInput((prev) => ({ ...prev, [key]: value }));

  const errorText: Record<PostTaskField, string> = {
    title: t.errors.title, category: t.errors.category, date: t.errors.date, district: t.errors.district,
    details: t.errors.details, budget: t.errors.budget, floor: t.errors.floor,
  };

  const problems = validatePostTask(input);
  const stepBad = (s: number) => (Object.keys(problems) as PostTaskField[]).filter((f) => FIELD_STEP[f] === s);
  const canContinue = stepBad(step).length === 0 && (step !== STEP_WHEN || timingChosen);

  function next() {
    if (!canContinue) return;
    setBanner(null);
    setStep(step + 1);
  }

  function submit() {
    if (Object.keys(problems).length) return;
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
    shown[f] && problems[f] ? <p className="form__error" role="alert">{errorText[f]}</p> : null;

  const today = hkToday();
  const amount = input.budget ? formatHKD(Number(input.budget), locale) : "HK$0";

  // ----- text used on the review screen -----
  const category = categoryById(input.categoryId);
  const whenText =
    input.timingType === "flexible" || !input.date
      ? dict.task.flexible
      : `${input.timingType === "on" ? dict.task.onDate : dict.task.beforeDate} ${formatDate(input.date, locale)}${
          input.timeOfDay !== "anytime" ? `, ${dict.task[input.timeOfDay]}` : ""
        }`;
  const whereText = input.remote ? w.where.online : districtLabel(districtById(input.districtId), locale);

  const screens: { h: string; sub: string }[] = [
    w.title, w.category, w.when, { h: w.where.h, sub: w.where.sub }, w.describe, { h: w.budget.h, sub: w.budget.sub }, w.review,
  ];
  const head = screens[step];

  return (
    <div className="wiz">
      <div className="wiz__top">
        {step === 0 ? (
          <Link href={`/${locale}`} className="wiz__back" aria-label={w.back}>
            <Icon name="arrowLeft" size={24} />
          </Link>
        ) : (
          <button type="button" className="wiz__back" onClick={() => setStep(step - 1)} aria-label={w.back} disabled={pending}>
            <Icon name="arrowLeft" size={24} />
          </button>
        )}
        <div
          className="wiz__progress"
          role="progressbar"
          aria-label={w.progress(step + 1, WIZARD_SCREENS)}
          aria-valuemin={1}
          aria-valuemax={WIZARD_SCREENS}
          aria-valuenow={step + 1}
        >
          <span style={{ width: `${((step + 1) / WIZARD_SCREENS) * 100}%` }} />
        </div>
        <span className="wiz__top-gap" />
      </div>

      <form
        className="wiz__form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (step < STEP_REVIEW) next();
          else submit();
        }}
      >
        <div className="wiz__body">
          <h1 className="wiz__h">{head.h}</h1>
          <p className="wiz__sub">{head.sub}</p>

          {step === STEP_TITLE && (
            <div className="field">
              <input
                className="wiz__input"
                value={input.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder={w.title.ph}
                maxLength={100}
                autoFocus
                aria-label={w.title.h}
              />
              <small className="wiz__hint">{w.chars(6)}</small>
              {err("title")}
            </div>
          )}

          {step === STEP_CATEGORY && (
            <>
              <ul className="cat-grid cat-grid--pick" role="radiogroup" aria-label={w.category.h}>
                {CATEGORIES.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={input.categoryId === c.id}
                      className={`cat-tile${input.categoryId === c.id ? " is-on" : ""}`}
                      onClick={() => set("categoryId", c.id)}
                    >
                      <Icon name={c.id} size={28} />
                      <span>{categoryLabel(c, locale)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {err("category")}
            </>
          )}

          {step === STEP_WHEN && (
            <>
              <div className="wiz__options" role="radiogroup" aria-label={w.when.h}>
                {([["on", t.timingOn], ["before", t.timingBefore], ["flexible", t.timingFlexible]] as [TimingType, string][]).map(
                  ([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={timingChosen && input.timingType === value}
                      className={`wiz__option${timingChosen && input.timingType === value ? " is-on" : ""}`}
                      onClick={() => {
                        setTimingChosen(true);
                        set("timingType", value);
                      }}
                    >
                      {label}
                    </button>
                  ),
                )}
              </div>
              {timingChosen && input.timingType !== "flexible" && (
                <div className="wiz__when">
                  <label className="field">
                    <span>{t.dateLabel}</span>
                    <input className="wiz__input" type="date" min={today} value={input.date} onChange={(e) => set("date", e.target.value)} />
                    {err("date")}
                  </label>
                  <div className="field">
                    <span>{t.timeOfDayLabel}</span>
                    <div className="wiz__pills" role="radiogroup" aria-label={t.timeOfDayLabel}>
                      {TIMES.map((x) => (
                        <button
                          key={x}
                          type="button"
                          role="radio"
                          aria-checked={input.timeOfDay === x}
                          className={`pill${input.timeOfDay === x ? " is-on" : ""}`}
                          onClick={() => set("timeOfDay", x)}
                        >
                          {dict.task[x]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {step === STEP_WHERE && (
            <>
              <div className="wiz__tiles" role="radiogroup" aria-label={w.where.h}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={!input.remote}
                  className={`wiz__tile${!input.remote ? " is-on" : ""}`}
                  onClick={() => set("remote", false)}
                >
                  <Icon name="house" size={28} />
                  <strong>{w.where.inPerson}</strong>
                  <span>{w.where.inPersonSub}</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={input.remote}
                  className={`wiz__tile${input.remote ? " is-on" : ""}`}
                  onClick={() => set("remote", true)}
                >
                  <Icon name="laptop" size={28} />
                  <strong>{w.where.online}</strong>
                  <span>{w.where.onlineSub}</span>
                </button>
              </div>

              {!input.remote && (
                <>
                  <label className="field">
                    <span>{t.districtLabel}</span>
                    <select className="wiz__input" value={input.districtId} onChange={(e) => set("districtId", e.target.value)}>
                      <option value="">{t.chooseDistrict}</option>
                      {DISTRICTS.map((d) => (
                        <option key={d.id} value={d.id}>{districtLabel(d, locale)}</option>
                      ))}
                    </select>
                    {err("district")}
                  </label>

                  <details className="wiz__more">
                    <summary>{w.where.more}</summary>
                    <label className="field">
                      <span>{t.landmarkLabel}</span>
                      <input className="wiz__input" value={input.landmark} onChange={(e) => set("landmark", e.target.value)} maxLength={60} />
                      <small>{t.landmarkHint}</small>
                    </label>
                    <div className="field-row field-row--3">
                      <label className="field">
                        <span>{t.floorLabel}</span>
                        <input
                          className="wiz__input"
                          inputMode="numeric"
                          value={input.floor}
                          onChange={(e) => set("floor", e.target.value.replace(/\D/g, "").slice(0, 3))}
                        />
                        {err("floor")}
                      </label>
                      <label className="field">
                        <span>{t.liftLabel}</span>
                        <select className="wiz__input" value={input.lift} onChange={(e) => set("lift", e.target.value as PostTaskInput["lift"])}>
                          <option value="">{t.unknown}</option>
                          <option value="yes">{t.yes}</option>
                          <option value="no">{t.no}</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>{t.loadingBayLabel}</span>
                        <select className="wiz__input" value={input.loadingBay} onChange={(e) => set("loadingBay", e.target.value as PostTaskInput["loadingBay"])}>
                          <option value="">{t.unknown}</option>
                          <option value="yes">{t.yes}</option>
                          <option value="no">{t.no}</option>
                        </select>
                      </label>
                    </div>
                  </details>
                </>
              )}
            </>
          )}

          {step === STEP_DETAILS && (
            <div className="field">
              <textarea
                className="wiz__input wiz__textarea"
                rows={6}
                value={input.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder={w.describe.ph}
                maxLength={2000}
                autoFocus
                aria-label={w.describe.h}
              />
              <small className="wiz__hint">{w.chars(10)}</small>
              <small>{t.detailsHint}</small>
              {err("details")}
            </div>
          )}

          {step === STEP_BUDGET && (
            <div className="wiz__budget">
              <output className="wiz__amount" aria-label={t.budgetLabel}>{amount}</output>
              <label className="wiz__amount-field">
                <span className="sr-only">{t.budgetLabel}</span>
                <span className="phone-input">
                  <span className="phone-input__prefix">HK$</span>
                  <input
                    inputMode="numeric"
                    value={input.budget}
                    onChange={(e) => set("budget", e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder={`${BUDGET_MIN} - ${BUDGET_MAX.toLocaleString("en-HK")}`}
                  />
                </span>
              </label>
              <p className="wiz__hint wiz__hint--center">{t.budgetHint}</p>
              {err("budget")}
              <div className="keypad" role="group" aria-label={w.budget.keypad}>
                {KEYS.map((k, i) =>
                  k === "" ? (
                    <span key={i} />
                  ) : (
                    <button
                      key={k}
                      type="button"
                      className="keypad__key"
                      aria-label={k === "del" ? w.budget.delete : k}
                      onClick={() =>
                        set("budget", k === "del" ? input.budget.slice(0, -1) : (input.budget + k).replace(/^0+/, "").slice(0, 6))
                      }
                    >
                      {k === "del" ? <Icon name="backspace" size={26} /> : k}
                    </button>
                  ),
                )}
              </div>
              <p className="form__note">{t.budgetNote}</p>
            </div>
          )}

          {step === STEP_REVIEW && (
            <>
              <ul className="review">
                {[
                  { icon: input.categoryId || "tag", label: w.rows.category, value: categoryLabel(category, locale), to: STEP_CATEGORY },
                  { icon: "calendar", label: w.rows.when, value: whenText, to: STEP_WHEN },
                  { icon: input.remote ? "laptop" : "pin", label: w.rows.where, value: whereText, to: STEP_WHERE },
                  { icon: "note", label: w.rows.details, value: input.title.trim(), sub: input.description.trim(), to: STEP_TITLE },
                  { icon: "tag", label: w.rows.budget, value: formatHKD(Number(input.budget) || 0, locale), to: STEP_BUDGET },
                ].map((row) => (
                  <li key={row.label}>
                    <button type="button" className="review__row" onClick={() => setStep(row.to)} aria-label={`${w.review.change} ${row.label}`}>
                      <Icon name={row.icon} size={22} />
                      <span className="review__text">
                        <span className="review__value">{row.value}</span>
                        {row.sub ? <span className="review__sub">{row.sub}</span> : null}
                      </span>
                      <Icon name="chevronRight" size={20} />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="form__dev">{t.devNote}</p>
            </>
          )}

          {banner && <p className="form__error" role="alert">{banner}</p>}
        </div>

        <div className="wiz__footer">
          <button type="submit" className="wiz__cta" disabled={pending || (step < STEP_REVIEW ? !canContinue : false)}>
            {step < STEP_REVIEW ? w.continue : pending ? t.posting : t.submit}
          </button>
        </div>
      </form>
    </div>
  );
}
