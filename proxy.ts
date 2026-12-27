import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";

import { routing } from "./i18n/routing";
import { TRANSLATED_LOCALES } from "./lib/seo/metadata";

const handleI18nRouting = createMiddleware(routing);

/**
 * Locales that have a URL prefix but no translated copy.
 *
 * `fr`, `es` and `sw` are in `routing.locales`, so `/fr/about` is a live 200
 * page — but `i18n/request.ts` returns an empty message catalogue, so it serves
 * the same English sentences as `/about` and only differs by its canonical tag.
 * Google reported those as duplicates (60 "duplicate without user-selected
 * canonical", 32 "alternate page with proper canonical tag"): three copies of
 * every page, all pointing at one original, which also competes for crawl budget
 * with the pages that still need indexing.
 *
 * They are redirected to the unprefixed URL instead — one hop, permanent, and
 * the same destination their canonical already named. When a locale is added to
 * `TRANSLATED_LOCALES` (i.e. it has real translated copy), it drops out of this
 * list automatically and starts being served.
 */
const translated: readonly string[] = TRANSLATED_LOCALES;

function redirect(request: NextRequest, pathname: string, status = 308) {
  const target = new URL(`${pathname}${request.nextUrl.search}`, request.url);

  return NextResponse.redirect(target, status);
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  /*
   * 1. Untranslated non-default locale prefixes. The default locale is left to
   *    next-intl: it also uses `/en/...` internally while rewriting as-needed
   *    English URLs, and redirecting that internal path here sent `/about` back
   *    to itself with a 308.
   */
  const localePrefix = pathname.match(
    new RegExp(`^/(${routing.locales.join("|")})(?=/|$)`),
  );

  if (localePrefix) {
    const locale = localePrefix[1];
    const rest = pathname.slice(localePrefix[0].length) || "/";

    if (locale === routing.defaultLocale) {
      // next-intl internally rewrites unprefixed English URLs to `/en/...`.
      // Pass that internal path through without running locale detection again.
      // Explicit `/en/...` requests still carry the canonical on their page.
      return NextResponse.next();
    }

    if (!translated.includes(locale)) {
      return redirect(request, rest === "" ? "/" : rest);
    }
  }

  /*
   * 2. Case variants. Route matching is case-insensitive here — `/Tours` and
   *    `/TOURS` both served the tours page with a 200 and a canonical pointing
   *    at `/tours`, which is a duplicate URL Google is free to crawl. Every CMS
   *    slug is lowercase, so folding the path is safe.
   */
  const lower = pathname.toLowerCase();

  if (lower !== pathname) {
    return redirect(request, lower);
  }

  return handleI18nRouting(request);
}

export const config = {
  /*
   * Every page has to pass through the middleware, not just the locale-prefixed
   * ones: `localePrefix` is "as-needed", so `/about` is the English URL and is
   * only served after the middleware rewrites it to `/en/about`. The previous
   * matcher (`"/"` plus `/(fr|es|sw|en)/:path*`) skipped unprefixed subpaths
   * entirely, which made every internal English link a 404.
   *
   * Files with an extension — `/robots.txt`, `/sitemap.xml`, images, the Next
   * build output and the API routes — are excluded and served directly.
   *
   * Generated Open Graph images are excluded too: their canonical URL carries
   * the locale segment (`/en/opengraph-image`), and a locale redirect would make
   * every social crawler follow a hop before it sees the card.
   */
  matcher: ["/((?!api|_next|_vercel|.*opengraph-image.*|.*\\..*).*)"],
};
