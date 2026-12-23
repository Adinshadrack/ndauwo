import type { LanguageOption } from "trans-google-translate";

/**
 * The languages offered in the header and mobile switcher.
 *
 * One list rather than two copies: the header and the mobile menu had drifted
 * apart before, and a language present in one and missing from the other makes
 * the menu look broken.
 *
 * Translation is performed by the Google Translate widget, not by next-intl
 * routes, so the visitor's URL never changes and these are Google's own codes —
 * `zh-CN` / `zh-TW`, not the `zh` slug a locale route would use.
 */
export const TRANSLATION_LANGUAGES: LanguageOption[] = [
  { label: "English", value: "en", flag: "gb" },
  { label: "Français", value: "fr", flag: "fr" },
  { label: "Español", value: "es", flag: "es" },
  { label: "Kiswahili", value: "sw", flag: "tz" },
  { label: "简体中文", value: "zh-CN", flag: "cn" },
  { label: "繁體中文", value: "zh-TW", flag: "tw" },
];

/** Code shown in the trigger pill; "ZH-CN" does not fit the closed dropdown. */
const SHORT_LABELS: Record<string, string> = {
  en: "EN",
  fr: "FR",
  es: "ES",
  sw: "SW",
  "zh-CN": "简中",
  "zh-TW": "繁中",
};

export function languageShortLabel(value: string): string {
  return SHORT_LABELS[value] ?? value.toUpperCase();
}
