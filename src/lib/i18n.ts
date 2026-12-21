/* ============================================================================
   Staydirect — localization engine
   t(key) looks the English source string up in the dictionary for the active
   locale and falls back to the English key, so any string that is not yet
   translated simply renders in English — the UI never breaks.
   {placeholders} in a string are filled from the vars argument.
   ============================================================================ */

import type { Locale } from "@/types";
import { useCart } from "@/lib/store";
import { TRANSLATIONS } from "@/lib/translations";

export type { Locale };

export const LANGUAGES: { code: Locale; label: string }[] = [
  { code: "en", label: "English" },
  { code: "sw", label: "Swahili" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "it", label: "Italian" },
  { code: "es", label: "Spanish" },
];

export function languageLabel(code: Locale): string {
  return LANGUAGES.find((l) => l.code === code)?.label ?? "English";
}

type Vars = Record<string, string | number>;

export function translate(locale: Locale, key: string, vars?: Vars): string {
  let out = key;
  if (locale !== "en") {
    const row = TRANSLATIONS[key];
    const hit = row && row[locale];
    if (hit) out = hit;
  }
  if (vars) {
    for (const k in vars) out = out.split(`{${k}}`).join(String(vars[k]));
  }
  return out;
}

/** Hook returning a t() bound to the active locale; re-renders on locale change. */
export function useT(): (key: string, vars?: Vars) => string {
  const locale = useCart((s) => s.locale);
  return (key, vars) => translate(locale, key, vars);
}
