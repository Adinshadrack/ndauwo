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
          // Next's build output is never a landing page.
          "/_next/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
