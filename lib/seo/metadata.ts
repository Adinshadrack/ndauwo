import type { Metadata } from "next";

import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site-url";
import { SITE_NAME } from "@/lib/seo/site";

export type SiteLocale = (typeof routing.locales)[number];

/**
 * Locales whose copy has actually been translated.
 *
 * `i18n/request.ts` still returns an empty message catalogue, so every locale
 * route renders the same English page. Until a locale is listed here it stays
 * out of the multilingual cluster: its canonical points at the English URL and
 * no hreflang entry is emitted, which stops Google indexing four copies of one
 * English page.
 *
 * Add "fr", "es" or "sw" once that locale's messages are populated — the
 * canonical, hreflang and x-default output switch over automatically.
 */
export const TRANSLATED_LOCALES: readonly SiteLocale[] = [];

const OG_LOCALES: Record<SiteLocale, string> = {
  en: "en_GB",
  fr: "fr_FR",
  es: "es_ES",
  sw: "sw_KE",
};

export function isSiteLocale(value: string | undefined): value is SiteLocale {
  return routing.locales.some((locale) => locale === value);
}

/**
 * Prefixes a path with the locale segment. The default locale is served without
 * a prefix (`localePrefix: "as-needed"`), so `/tours` is both the English URL
 * and the one Google should rank.
 */
export function localePath(locale: string, path = "/"): string {
  const suffix =
    path === "" || path === "/"
      ? ""
      : path.startsWith("/")
        ? path
        : `/${path}`;

  if (!isSiteLocale(locale) || locale === routing.defaultLocale) {
    return suffix || "/";
  }

  return `/${locale}${suffix}`;
}

/** Absolute form of an already-localized path. */
export function absoluteFromPath(path: string): string {
  return path === "/" || path === "" ? SITE_URL : `${SITE_URL}${path}`;
}

/** Absolute, canonical form of a path — the version search engines should index. */
export function absoluteUrl(locale: string, path = "/"): string {
  return absoluteFromPath(localePath(locale, path));
}

/**
 * Search results cut descriptions at roughly 155–160 characters. Trimming here
 * keeps the visible sentence whole instead of letting Google chop a word in
 * half, and stops CMS copy from leaking a 250-character paragraph into the SERP.
 */
export function truncateForSerp(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, " ").trim();

  if (clean.length <= max) {
    return clean;
  }

  const cut = clean.slice(0, max);
  const lastSentenceEnd = Math.max(
    cut.lastIndexOf(". "),
    cut.lastIndexOf("! "),
    cut.lastIndexOf("? "),
  );

  if (lastSentenceEnd > 90) {
    return cut.slice(0, lastSentenceEnd + 1);
  }

  const lastSpace = cut.lastIndexOf(" ");
  const body = cut
    .slice(0, lastSpace > 0 ? lastSpace : max)
    .replace(/[,;:.]$/, "");

  // The ellipsis counts towards the budget: appending it to a full-length body
  // produced 159 character descriptions, which is the thing being avoided.
  return `${body.slice(0, max - 1).trimEnd()}…`;
}

/**
 * Search results cut titles at about 60 characters (roughly 561px), and Google
 * appends the site name itself when there is room for it. The root layout's
 * `title.template` appends " | Ndauwo Safaris" unconditionally, which pushed 16
 * pages to 61–75 characters — every tour and destination page, plus the FAQ.
 *
 * This budgets the whole string instead: the brand is kept when the result fits,
 * dropped when it does not, and the page title is only cut in the rare case where
 * it alone is over budget. Returning `{ absolute }` is what lets a page opt out
 * of the parent template.
 */
const TITLE_MAX = 60;

function cutAtWord(text: string, max: number): string {
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");

  return `${cut
    .slice(0, lastSpace > max * 0.6 ? lastSpace : max)
    .replace(/[,;:.!?-]$/, "")}…`;
}

export function titleWithBrand(title: string, brand = SITE_NAME): string {
  const clean = title.replace(/\s+/g, " ").trim();

  if (!clean) {
    return brand;
  }

  const branded = `${clean} | ${brand}`;

  if (branded.length <= TITLE_MAX) {
    return branded;
  }

  return clean.length <= TITLE_MAX ? clean : cutAtWord(clean, TITLE_MAX);
}

function isLocaleTranslated(locale: string): boolean {
  return (
    !isSiteLocale(locale) ||
    locale === routing.defaultLocale ||
    TRANSLATED_LOCALES.includes(locale)
  );
}

/**
 * Canonical plus hreflang for a single route.
 *
 * Untranslated locales canonicalise to the English page, so `/fr/tours` is
 * treated as a duplicate of `/tours` until French copy exists. Once a locale is
 * added to `TRANSLATED_LOCALES` it becomes self-canonical and joins the
 * `alternates.languages` cluster with `x-default` pinned to English.
 */
export function buildAlternates({
  locale,
  path,
}: {
  locale: string;
  path: string;
}): NonNullable<Metadata["alternates"]> {
  const defaultLocale = routing.defaultLocale;
  const canonical = isLocaleTranslated(locale)
    ? localePath(locale, path)
    : localePath(defaultLocale, path);

  /*
   * With no translated locales there is nothing to declare: a single `en` and
   * `x-default` pair both pointing at the canonical is a self-reference that
   * matches no other URL, and it muddies how Google groups the duplicate set.
   * Alternates are emitted only once a second language actually exists.
   */
  if (TRANSLATED_LOCALES.length === 0) {
    return { canonical };
  }

  const languages: Record<string, string> = {
    [defaultLocale]: localePath(defaultLocale, path),
    "x-default": localePath(defaultLocale, path),
  };

  for (const translated of TRANSLATED_LOCALES) {
    languages[translated] = localePath(translated, path);
  }

  return { canonical, languages };
}

type PageMetadataInput = {
  locale: string;
  /** Route path without the locale prefix, e.g. `/tours/serengeti`. */
  path: string;
  title: string;
  description: string;
  /** Two to four terms matching the page's own search intent. */
  keywords?: string[];
  openGraphType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  /** Set for utility pages that must stay out of the index. */
  noIndex?: boolean;
};

/**
 * Builds the full per-route metadata block: canonical, hreflang, Open Graph and
 * Twitter. `openGraph` is rebuilt rather than inherited because the Metadata API
 * shallow-merges it — a page that sets only a title would otherwise lose the
 * site name and locale.
 */
export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  keywords,
  openGraphType = "website",
  publishedTime,
  modifiedTime,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const alternates = buildAlternates({ locale, path });
  const canonicalPath =
    typeof alternates.canonical === "string" ? alternates.canonical : path;
  const ogLocale = isSiteLocale(locale) ? OG_LOCALES[locale] : OG_LOCALES.en;

  const finalDescription = truncateForSerp(description);
  const finalTitle = titleWithBrand(title);

  const shared = {
    title: finalTitle,
    description: finalDescription,
    // Built from the canonical itself, so `og:url` can never disagree with the
    // canonical tag (a cookie-selected locale used to leak into this value).
    url: absoluteFromPath(canonicalPath),
    siteName: SITE_NAME,
    locale: ogLocale,
  };

  const openGraph: Metadata["openGraph"] =
    openGraphType === "article"
      ? { ...shared, type: "article", publishedTime, modifiedTime }
      : { ...shared, type: "website" };

  return {
    // `absolute` bypasses the root layout's `%s | Ndauwo Safaris` template: the
    // brand is already accounted for inside the budget above.
    title: { absolute: finalTitle },
    description: finalDescription,
    ...(keywords?.length ? { keywords } : {}),
    alternates,
    openGraph,
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDescription,
    },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}
