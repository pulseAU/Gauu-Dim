"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import Icon from "./Icon";
import { createTaskAction } from "@/app/[locale]/tasks/new/actions";
import { categoryLabel, districtLabel, formatDate, formatHKD } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import { CATEGORIES, DISTRICTS, categoryById, districtById } from "@/lib/reference";
import { BUDGET_MAX, BUDGET_MIN, emptyInput, hkToday, validatePostTask, type PostTaskField, type PostTaskInput } from "@/lib/post-task";
import type { Locale, TimeOfDay, TimingType } from "@/lib/types";

const TIMES: TimeOfDay[] = ["anytime", "morning", "afternoon", "evening"];
const QUICK = [100, 200, 300, 500, 800, 1500];

type Section = "what" | "when" | "where" | "details" | "budget";
const SECTION_FIELDS: Record<Section, PostTaskField[]> = {
  what: ["title", "category"],
  when: ["date"],
  where: ["district", "floor"],
  details: ["details"],
  budget: ["budget"],
};
const FIELD_ANCHOR: Record<PostTaskField, string> = {
  title: "what", category: "what", date: "when", district: "where", floor: "where", details: "details", budget: "budget",
};

/**
 * Posting form. One scrolling page with five sections and a live preview of the task,
 * rather than one question per screen. On a phone the preview sits above the Post bar.
 */
export default function PostTaskWizard({
  locale, initialTitle = "", initialCategory = "",
}: {
  locale: Locale;
  initialTitle?: string;
  initialCategory?: string;
}) {
  const dict = getDict(locale);
  const t = dict.post;
  const c = dict.compose;

  const [input, setInput] = useState<PostTaskInput>(() => ({
    ...emptyInput(locale),
    timingType: "flexible",
    title: initialTitle.slice(0, 100),
    categoryId: CATEGORIES.some((x) => x.id === initialCategory) ? initialCategory : "",
  }));
  const [attempted, setAttempted] = useState(false);
  const [serverErrors, setServerErrors] = useState<Partial<Record<PostTaskField, true>>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const set = <K extends keyof PostTaskInput>(key: K, value: PostTaskInput[K]) =>
    setInput((prev) => ({ ...prev, [key]: value }));

  const problems = validatePostTask(input);
  const errorText: Record<PostTaskField, string> = {
    title: t.errors.title, category: t.errors.category, date: t.errors.date, district: t.errors.district,
    details: t.errors.details, budget: t.errors.budget, floor: t.errors.floor,
  };
  const err = (f: PostTaskField) =>
    (attempted || serverErrors[f]) && problems[f] ? <p className="form__error" role="alert">{errorText[f]}</p> : null;

  const sectionOk = (s: Section) => {
    const clean = SECTION_FIELDS[s].every((f) => !problems[f]);
    if (s === "what") return clean && input.title.trim().length > 0;
    if (s === "where") return clean && (input.remote || input.districtId !== "");
    if (s === "details") return clean && input.description.trim().length > 0;
    if (s === "budget") return clean && input.budget !== "";
    return clean;
  };

  function jumpToFirstError(errs: Partial<Record<PostTaskField, true>>) {
    const order: PostTaskField[] = ["title", "category", "date", "district", "floor", "details", "budget"];
    const first = order.find((f) => errs[f]);
    if (first) document.getElementById(`sec-${FIELD_ANCHOR[first]}`)?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function submit() {
    setBanner(null);
    const errs = validatePostTask(input);
    if (Object.keys(errs).length) {
      setAttempted(true);
      setBanner(c.fixErrors);
      jumpToFirstError(errs);
      return;
    }
    start(async () => {
      const result = await createTaskAction(locale, input);
      // A successful post redirects, so we only get here when something needs fixing.
      if (!result) return;
      if (result.errors) {
        setServerErrors(result.errors);
        setAttempted(true);
        jumpToFirstError(result.errors);
      } else if (result.limit) setBanner(t.errors.limit);
      else setBanner(t.errors.generic);
    });
  }

  const today = hkToday();
  const category = input.categoryId ? categoryById(input.categoryId) : null;
  const budgetNum = Number(input.budget) || 0;
  const whenText =
    input.timingType === "flexible" || !input.date
      ? dict.task.flexible
      : `${input.timingType === "on" ? dict.task.onDate : dict.task.beforeDate} ${formatDate(input.date, locale)}${
          input.timeOfDay !== "anytime" ? `, ${dict.task[input.timeOfDay]}` : ""
        }`;
  const placeText = input.remote
    ? dict.task.remote
    : input.districtId
      ? districtLabel(districtById(input.districtId), locale)
      : t.chooseDistrict;
  const hue = (Math.max(0, CATEGORIES.findIndex((x) => x.id === input.categoryId)) * 47) % 360;

  const heading = (s: Section, n: number, label: string, optional?: boolean) => (
    <h2 className="csec__h">
      <span className={`csec__n${sectionOk(s) ? " is-done" : ""}`} aria-hidden="true">
        {sectionOk(s) ? <Icon name="check" size={16} /> : n}
      </span>
      <span>{label}</span>
      {sectionOk(s) ? <span className="sr-only">{c.done}</span> : null}
      {optional ? <small>{c.optional}</small> : null}
    </h2>
  );

  return (
    <div className="compose">
      <div className="compose__top">
        <Link href={`/${locale}`} className="compose__back" aria-label={t.back}>
          <Icon name="arrowLeft" size={24} />
        </Link>
        <h1>{t.title}</h1>
      </div>

      <div className="compose__grid">
        <form
          id="compose-form"
          ref={formRef}
          className="compose__form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <section id="sec-what" className="csec">
            {heading("what", 1, c.sections.what)}
            <label className="field">
              <span>{t.titleLabel}</span>
              <input
                className="cinput"
                value={input.title}
                onChange={(e) => set("title", e.target.value)}
                maxLength={100}
                autoComplete="off"
                autoFocus={!initialTitle}
              />
              <small>{t.titleHint}</small>
              {err("title")}
            </label>
            <div className="field">
              <span id="cat-label">{t.categoryLabel}</span>
              <div className="cchips" role="radiogroup" aria-labelledby="cat-label">
                {CATEGORIES.map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    role="radio"
                    aria-checked={input.categoryId === x.id}
                    className={`cchip${input.categoryId === x.id ? " is-on" : ""}`}
                    onClick={() => set("categoryId", x.id)}
                  >
                    <Icon name={x.id} size={18} />
                    {categoryLabel(x, locale)}
                  </button>
                ))}
              </div>
              {err("category")}
            </div>
          </section>

          <section id="sec-when" className="csec">
            {heading("when", 2, c.sections.when)}
            <div className="seg" role="radiogroup" aria-label={t.timingLabel}>
              {([["on", t.timingOn], ["before", t.timingBefore], ["flexible", t.timingFlexible]] as [TimingType, string][]).map(
                ([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={input.timingType === value}
                    className={input.timingType === value ? "is-on" : ""}
                    onClick={() => set("timingType", value)}
                  >
                    {label}
                  </button>
                ),
              )}
            </div>
            {input.timingType !== "flexible" && (
              <>
                <label className="field">
                  <span>{t.dateLabel}</span>
                  <input className="cinput" type="date" min={today} value={input.date} onChange={(e) => set("date", e.target.value)} />
                  {err("date")}
                </label>
                <div className="field">
                  <span id="tod-label">{t.timeOfDayLabel}</span>
                  <div className="cchips" role="radiogroup" aria-labelledby="tod-label">
                    {TIMES.map((x) => (
                      <button
                        key={x}
                        type="button"
                        role="radio"
                        aria-checked={input.timeOfDay === x}
                        className={`cchip${input.timeOfDay === x ? " is-on" : ""}`}
                        onClick={() => set("timeOfDay", x)}
                      >
                        {dict.task[x]}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>

          <section id="sec-where" className="csec">
            {heading("where", 3, c.sections.where)}
            <div className="seg" role="radiogroup" aria-label={t.locationLabel}>
              <button type="button" role="radio" aria-checked={!input.remote} className={!input.remote ? "is-on" : ""} onClick={() => set("remote", false)}>
                <Icon name="house" size={18} />{dict.wiz.where.inPerson}
              </button>
              <button type="button" role="radio" aria-checked={input.remote} className={input.remote ? "is-on" : ""} onClick={() => set("remote", true)}>
                <Icon name="laptop" size={18} />{dict.wiz.where.online}
              </button>
            </div>
            {!input.remote && (
              <>
                <label className="field">
                  <span>{t.districtLabel}</span>
                  <select className="cinput" value={input.districtId} onChange={(e) => set("districtId", e.target.value)}>
                    <option value="">{t.chooseDistrict}</option>
                    {DISTRICTS.map((d) => (
                      <option key={d.id} value={d.id}>{districtLabel(d, locale)}</option>
                    ))}
                  </select>
                  {err("district")}
                </label>
                <details className="cmore">
                  <summary>{dict.wiz.where.more}</summary>
                  <label className="field">
                    <span>{t.landmarkLabel}</span>
                    <input className="cinput" value={input.landmark} onChange={(e) => set("landmark", e.target.value)} maxLength={60} />
                    <small>{t.landmarkHint}</small>
                  </label>
                  <div className="field-row field-row--3">
                    <label className="field">
                      <span>{t.floorLabel}</span>
                      <input
                        className="cinput"
                        inputMode="numeric"
                        value={input.floor}
                        onChange={(e) => set("floor", e.target.value.replace(/\D/g, "").slice(0, 3))}
                      />
                      {err("floor")}
                    </label>
                    <label className="field">
                      <span>{t.liftLabel}</span>
                      <select className="cinput" value={input.lift} onChange={(e) => set("lift", e.target.value as PostTaskInput["lift"])}>
                        <option value="">{t.unknown}</option>
                        <option value="yes">{t.yes}</option>
                        <option value="no">{t.no}</option>
                      </select>
                    </label>
                    <label className="field">
                      <span>{t.loadingBayLabel}</span>
                      <select className="cinput" value={input.loadingBay} onChange={(e) => set("loadingBay", e.target.value as PostTaskInput["loadingBay"])}>
                        <option value="">{t.unknown}</option>
                        <option value="yes">{t.yes}</option>
                        <option value="no">{t.no}</option>
                      </select>
                    </label>
                  </div>
                </details>
              </>
            )}
          </section>

          <section id="sec-details" className="csec">
            {heading("details", 4, c.sections.details)}
            <label className="field">
              <span className="sr-only">{t.detailsLabel}</span>
              <textarea
                className="cinput ctextarea"
                rows={5}
                value={input.description}
                onChange={(e) => set("description", e.target.value)}
                maxLength={2000}
                aria-label={t.detailsLabel}
                placeholder={dict.wiz.describe.ph}
              />
              <small>{t.detailsHint}</small>
              {err("details")}
            </label>
          </section>

          <section id="sec-budget" className="csec">
            {heading("budget", 5, c.sections.budget)}
            <div className="field">
              <span id="quick-label">{c.priceChips}</span>
              <div className="cchips" role="radiogroup" aria-labelledby="quick-label">
                {QUICK.map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={budgetNum === v}
                    className={`cchip${budgetNum === v ? " is-on" : ""}`}
                    onClick={() => set("budget", String(v))}
                  >
                    {formatHKD(v, locale)}
                  </button>
                ))}
              </div>
            </div>
            <label className="field">
              <span>{c.custom}</span>
              <span className="phone-input">
                <span className="phone-input__prefix">HK$</span>
                <input
                  inputMode="numeric"
                  value={input.budget}
                  onChange={(e) => set("budget", e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder={`${BUDGET_MIN} - ${BUDGET_MAX.toLocaleString("en-HK")}`}
                  aria-label={t.budgetLabel}
                />
              </span>
              <small>{t.budgetHint}</small>
              {err("budget")}
            </label>
            <p className="form__note">{t.budgetNote}</p>
          </section>

          <p className="form__scope">
            {dict.scope.note} <Link href={`/${locale}/help/rules`} target="_blank">{dict.scope.link}</Link>
          </p>
          <p className="form__dev">{t.devNote}</p>
          {banner && (banner !== c.fixErrors || Object.keys(problems).length > 0) ? (
            <p className="form__error" role="alert">{banner}</p>
          ) : null}
        </form>

        <aside className="compose__preview" aria-label={c.previewTitle}>
          <h2>{c.previewTitle}</h2>
          <p className="compose__hint">{c.previewHint}</p>
          <div className="tile tile--static">
            <div className="tile__media" style={{ "--h": hue } as React.CSSProperties}>
              <span className="tile__ph" aria-hidden="true"><Icon name={input.categoryId || "check"} size={44} /></span>
              <span className="tile__price">{budgetNum ? formatHKD(budgetNum, locale) : "HK$ -"}</span>
            </div>
            <div className="tile__body">
              <span className="tile__cat">{category ? categoryLabel(category, locale) : c.chooseCategory}</span>
              <h3 className={`tile__title${input.title.trim() ? "" : " is-empty"}`}>
                {input.title.trim() || c.previewPlaceholder}
              </h3>
              <p className="tile__meta"><Icon name="pin" size={15} /><span>{placeText}</span></p>
              <p className="tile__meta"><Icon name="calendar" size={15} /><span>{whenText}</span></p>
              <div className="tile__foot">
                <span className="status status--open">{dict.task.open}</span>
                <span className="tile__offers">{dict.task.offers(0)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <div className="compose__bar">
        <div className="compose__sum">
          <span>{c.barLabel}</span>
          <strong>{budgetNum ? formatHKD(budgetNum, locale) : c.barNone}</strong>
        </div>
        <button type="submit" form="compose-form" className="compose__cta" disabled={pending}>
          {pending ? t.posting : t.submit}
        </button>
      </div>
    </div>
  );
}
