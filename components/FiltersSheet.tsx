"use client";

import { useEffect, useRef } from "react";
import Icon from "./Icon";
import { categoryLabel, districtLabel } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import { CATEGORIES, DISTRICTS, districtById } from "@/lib/reference";
import type { Locale } from "@/lib/types";

export type Mode = "all" | "inperson" | "remote";

export interface Filters {
  categories: string[];
  mode: Mode;
  district: string;
  distance: number;
  minPrice: string;
  maxPrice: string;
  openOnly: boolean;
  noOffersOnly: boolean;
}

export const DEFAULT_FILTERS: Filters = {
  categories: [], mode: "all", district: "", distance: 10, minPrice: "", maxPrice: "", openOnly: true, noOffersOnly: false,
};

export function activeFilterCount(f: Filters): number {
  return (
    (f.categories.length ? 1 : 0) +
    (f.mode !== "all" ? 1 : 0) +
    (f.district ? 1 : 0) +
    (f.minPrice || f.maxPrice ? 1 : 0) +
    (f.openOnly ? 0 : 1) +
    (f.noOffersOnly ? 1 : 0)
  );
}

/** Full screen on a phone, a side panel on a wide screen. Changes apply straight away. */
export default function FiltersSheet({
  locale, filters, onChange, onReset, onClose, resultCount,
}: {
  locale: Locale;
  filters: Filters;
  onChange: (patch: Partial<Filters>) => void;
  onReset: () => void;
  onClose: () => void;
  resultCount: number;
}) {
  const t = getDict(locale).filters;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const place = districtById(filters.district);
  const toggleCategory = (id: string) =>
    onChange({
      categories: filters.categories.includes(id) ? filters.categories.filter((c) => c !== id) : [...filters.categories, id],
    });

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={t.sheetLabel}>
      <button type="button" className="sheet__backdrop" onClick={onClose} aria-label={t.close} tabIndex={-1} />
      <div className="sheet__panel">
        <div className="sheet__head">
          <button ref={closeRef} type="button" className="icon-button" onClick={onClose} aria-label={t.close}>
            <Icon name="x" size={24} />
          </button>
          <h2>{t.title}</h2>
        </div>

        <div className="sheet__body">
          <fieldset className="sheet__group">
            <legend>{t.categories}</legend>
            <p className="sheet__hint">{t.categoriesHint}</p>
            <div className="wiz__pills">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={filters.categories.includes(c.id)}
                  className={`pill${filters.categories.includes(c.id) ? " is-on" : ""}`}
                  onClick={() => toggleCategory(c.id)}
                >
                  {categoryLabel(c, locale)}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="sheet__group">
            <legend>{t.toBeDone}</legend>
            <div className="segmented" role="radiogroup" aria-label={t.toBeDone}>
              {([["inperson", t.inPerson], ["remote", t.remotely], ["all", t.all]] as [Mode, string][]).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={filters.mode === m}
                  className={filters.mode === m ? "is-on" : ""}
                  onClick={() => onChange({ mode: m })}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          {filters.mode !== "remote" && (
            <div className="sheet__group">
              <label className="sheet__label" htmlFor="f-district">{t.location}</label>
              <select
                id="f-district"
                className="wiz__input"
                value={filters.district}
                onChange={(e) => onChange({ district: e.target.value })}
              >
                <option value="">{t.anywhere}</option>
                {DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>{districtLabel(d, locale)}</option>
                ))}
              </select>

              <label className="sheet__label sheet__label--row" htmlFor="f-distance">
                <span>{t.distance}</span>
                <span>{place ? t.withinKm(filters.distance, districtLabel(place, locale)) : ""}</span>
              </label>
              <input
                id="f-distance"
                type="range"
                min={1}
                max={30}
                step={1}
                value={filters.distance}
                disabled={!place}
                onChange={(e) => onChange({ distance: Number(e.target.value) })}
              />
              {!place && <p className="sheet__hint">{t.distanceNeedsDistrict}</p>}
            </div>
          )}

          <fieldset className="sheet__group">
            <legend>{t.price}</legend>
            <div className="field-row">
              <label className="field">
                <span>{t.priceMin}</span>
                <input
                  className="wiz__input"
                  inputMode="numeric"
                  value={filters.minPrice}
                  onChange={(e) => onChange({ minPrice: e.target.value.replace(/\D/g, "").slice(0, 6) })}
                />
              </label>
              <label className="field">
                <span>{t.priceMax}</span>
                <input
                  className="wiz__input"
                  inputMode="numeric"
                  value={filters.maxPrice}
                  onChange={(e) => onChange({ maxPrice: e.target.value.replace(/\D/g, "").slice(0, 6) })}
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="sheet__group">
            <legend>{t.other}</legend>
            <label className="switch">
              <span>
                <strong>{t.availableOnly}</strong>
                <small>{t.availableOnlyHint}</small>
              </span>
              <input type="checkbox" role="switch" checked={filters.openOnly} onChange={(e) => onChange({ openOnly: e.target.checked })} />
            </label>
            <label className="switch">
              <span>
                <strong>{t.noOffersOnly}</strong>
                <small>{t.noOffersOnlyHint}</small>
              </span>
              <input type="checkbox" role="switch" checked={filters.noOffersOnly} onChange={(e) => onChange({ noOffersOnly: e.target.checked })} />
            </label>
          </fieldset>
        </div>

        <div className="sheet__foot">
          <button type="button" className="button button--ghost sheet__reset" onClick={onReset}>{t.reset}</button>
          <button type="button" className="button sheet__apply" onClick={onClose}>{t.show(resultCount)}</button>
        </div>
      </div>
    </div>
  );
}
