/* ============================================================================
   Staydirect — localization scaffold
   The language list the header dropdown offers. The translation dictionary and
   the t() helper are added in the full-translation pass; for now selecting a
   language only records the locale.
   ============================================================================ */

import type { Locale } from "@/types";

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
