import type { Category, District, Locale } from "./types";

const intlLocale = (locale: Locale) => (locale === "zh-HK" ? "zh-HK" : "en-HK");

export function formatHKD(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency: "HKD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(isoDate: string, locale: Locale): string {
  // isoDate is YYYY-MM-DD, treat as a calendar date in Hong Kong.
  const d = new Date(`${isoDate}T12:00:00+08:00`);
  return new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Hong_Kong",
  }).format(d);
}

export function formatRelative(iso: string, locale: Locale, now: number = Date.now()): string {
  const diffSeconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const rtf = new Intl.RelativeTimeFormat(intlLocale(locale), { numeric: "auto" });
  const abs = Math.abs(diffSeconds);
  if (abs < 60) return locale === "zh-HK" ? "剛剛" : "just now";
  if (abs < 3600) return rtf.format(Math.round(diffSeconds / 60), "minute");
  if (abs < 86_400) return rtf.format(Math.round(diffSeconds / 3600), "hour");
  return rtf.format(Math.round(diffSeconds / 86_400), "day");
}

export function categoryLabel(c: Category | undefined, locale: Locale): string {
  if (!c) return "";
  return locale === "zh-HK" ? c.zh : c.en;
}

export function regionLabel(r: { en: string; zh: string } | undefined, locale: Locale): string {
  if (!r) return "";
  return locale === "zh-HK" ? r.zh : r.en;
}

export function districtLabel(d: District | undefined, locale: Locale): string {
  if (!d) return "";
  return locale === "zh-HK" ? d.zh : d.en;
}
