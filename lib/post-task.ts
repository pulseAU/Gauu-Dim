import { CATEGORIES, DISTRICTS } from "./reference";
import type { Locale, TimeOfDay, TimingType } from "./types";

/**
 * Shared by the wizard (to gate each step) and the server action (the real check).
 * Pure functions only, so it is safe to import on both sides.
 */
export interface PostTaskInput {
  lang: Locale;
  title: string;
  categoryId: string;
  timingType: TimingType;
  date: string; // YYYY-MM-DD, empty when flexible
  timeOfDay: TimeOfDay;
  remote: boolean;
  districtId: string;
  landmark: string;
  floor: string; // digits or empty
  lift: "yes" | "no" | "";
  loadingBay: "yes" | "no" | "";
  description: string;
  budget: string; // digits
}

export type PostTaskField = "title" | "category" | "date" | "district" | "details" | "budget" | "floor";

export const BUDGET_MIN = 50;
export const BUDGET_MAX = 100_000;

export function hkToday(now: number = Date.now()): string {
  return new Date(now + 8 * 3600_000).toISOString().slice(0, 10);
}

export function emptyInput(lang: Locale): PostTaskInput {
  return {
    lang, title: "", categoryId: "", timingType: "on", date: "", timeOfDay: "anytime", remote: false,
    districtId: "", landmark: "", floor: "", lift: "", loadingBay: "", description: "", budget: "",
  };
}

export function validatePostTask(input: PostTaskInput, now: number = Date.now()): Partial<Record<PostTaskField, true>> {
  const errors: Partial<Record<PostTaskField, true>> = {};
  const title = input.title.trim();
  if (title.length < 6 || title.length > 100) errors.title = true;
  if (!CATEGORIES.some((c) => c.id === input.categoryId)) errors.category = true;

  if (!["on", "before", "flexible"].includes(input.timingType)) errors.date = true;
  if (input.timingType !== "flexible") {
    const today = hkToday(now);
    const limit = hkToday(now + 366 * 86_400_000);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || Number.isNaN(Date.parse(input.date)) || input.date < today || input.date > limit) {
      errors.date = true;
    }
  }

  if (!input.remote && !DISTRICTS.some((d) => d.id === input.districtId)) errors.district = true;
  if (input.floor !== "" && !(/^\d{1,3}$/.test(input.floor) && Number(input.floor) <= 200)) errors.floor = true;

  const details = input.description.trim();
  if (details.length < 10 || details.length > 2000) errors.details = true;

  const budget = Number(input.budget);
  if (!/^\d{1,6}$/.test(input.budget) || budget < BUDGET_MIN || budget > BUDGET_MAX) errors.budget = true;
  return errors;
}

/** Which wizard step each field lives on (0 based). */
export const FIELD_STEP: Record<PostTaskField, number> = {
  title: 0, category: 1, date: 2, district: 3, floor: 3, details: 4, budget: 5,
};

/** Screens in the posting flow: title, category, when, where, details, budget, then a review. */
export const WIZARD_SCREENS = 7;
