import "server-only";
import type { Locale } from "../types";

/**
 * One small interface so the translation service can be swapped without touching
 * the pages. Add another provider here and select it with TRANSLATE_PROVIDER.
 */
export interface TranslationProvider {
  name: string;
  /** Translates each text from one language to the other. Same order in, same order out. */
  translate(texts: string[], from: Locale, to: Locale): Promise<string[]>;
}

const DEEPL_SOURCE: Record<Locale, string> = { "zh-HK": "ZH", en: "EN" };
// Traditional Chinese for Hong Kong readers, British spelling for English.
const DEEPL_TARGET: Record<Locale, string> = { "zh-HK": "ZH-HANT", en: "EN-GB" };

function deepl(key: string): TranslationProvider {
  // Free plan keys end in ":fx" and use a different host. DEEPL_API_URL exists for tests only.
  const base = process.env.DEEPL_API_URL ?? (key.endsWith(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com");
  return {
    name: "deepl",
    async translate(texts, from, to) {
      const res = await fetch(`${base}/v2/translate`, {
        method: "POST",
        headers: { Authorization: `DeepL-Auth-Key ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ text: texts, source_lang: DEEPL_SOURCE[from], target_lang: DEEPL_TARGET[to] }),
        signal: AbortSignal.timeout(10_000),
        cache: "no-store",
      });
      // Never log the request or the key. The status alone is enough to debug.
      if (!res.ok) throw new Error(`DeepL returned ${res.status}`);
      const data = (await res.json()) as { translations?: { text?: string }[] };
      const out = data.translations?.map((t) => t.text);
      if (!out || out.length !== texts.length || out.some((t) => typeof t !== "string" || t === "")) {
        throw new Error("DeepL returned an unexpected response");
      }
      return out as string[];
    },
  };
}

/** For development and tests only. Marks the text instead of translating it. */
function mock(): TranslationProvider {
  return {
    name: "mock",
    async translate(texts, _from, to) {
      return texts.map((t) => `[${to === "en" ? "EN" : "中文"} test translation] ${t}`);
    },
  };
}

/** The configured provider, or null when translation is switched off (no key set). */
export function getProvider(): TranslationProvider | null {
  const choice = process.env.TRANSLATE_PROVIDER;
  if (choice === "mock") return mock();
  const key = process.env.DEEPL_AUTH_KEY;
  if (key && (!choice || choice === "deepl")) return deepl(key);
  return null;
}

export function translationEnabled(): boolean {
  return getProvider() !== null;
}

/**
 * Characters allowed per calendar month (UTC). The default sits under DeepL's free
 * 500,000 so the free plan is never exceeded by accident.
 */
export function monthlyCharLimit(): number {
  const n = Number(process.env.TRANSLATE_MONTHLY_CHAR_LIMIT);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 400_000;
}
