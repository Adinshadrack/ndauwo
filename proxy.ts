import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";

export default createMiddleware(routing);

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
