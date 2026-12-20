import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es", "sw"],
  defaultLocale: "en",
  /*
   * English is served from the root (`/tours`), not `/en/tours`. next-intl
   * defaults to "always", which made `/` and every internal link a 307 to an
   * `/en` duplicate — bad for crawl budget and inconsistent with the canonicals
   * and sitemap, which all advertise the unprefixed URL.
   */
  localePrefix: "as-needed",
});

export function isLocale(
  locale: string | undefined
): locale is (typeof routing.locales)[number] {
  return routing.locales.some((supportedLocale) => supportedLocale === locale);
}
