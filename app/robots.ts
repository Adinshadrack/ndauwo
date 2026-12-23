import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site-url";

/**
 * Served from the app root so it resolves at `/robots.txt`.
 *
 * It lives outside `app/[locale]` on purpose: the next-intl proxy does not match
 * `/robots.txt`, so a locale-scoped robots file is never reached and the
 * sitemap reference below would 404.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/admin/",
          "/dashboard/",
          "/private/",
          /*
           * `/_next/` used to be listed here. It is not a page directory: it is
           * where the site's own CSS and JavaScript are served, and blocking it
           * stops Googlebot rendering the page — the exact thing robots.txt must
           * not do. Those files are not indexable as pages anyway, so they need
           * no rule.
           */
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
