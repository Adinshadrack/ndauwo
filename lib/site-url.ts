const DEFAULT_SITE_URL = "https://www.ndauwosafaris.co.tz";

const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL;
const normalizedSiteUrl = /^[a-z][a-z\d+.-]*:\/\//i.test(configuredSiteUrl)
  ? configuredSiteUrl
  : `https://${configuredSiteUrl}`;
const parsedSiteUrl = new URL(normalizedSiteUrl);

if (parsedSiteUrl.protocol !== "https:" && parsedSiteUrl.protocol !== "http:") {
  throw new Error("NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.");
}

/**
 * Vercel serves the apex with a 308 to `www`, so an apex `NEXT_PUBLIC_SITE_URL`
 * silently turns every canonical into a redirect target. That is exactly how the
 * site acquired 324 "canonical points to redirect" errors, so it is worth saying
 * out loud during a build rather than discovering it on the next crawl.
 */
if (parsedSiteUrl.hostname === "ndauwosafaris.co.tz") {
  console.warn(
    "[seo] NEXT_PUBLIC_SITE_URL is the apex domain, which 308-redirects to www.ndauwosafaris.co.tz. " +
      "Every canonical, sitemap URL and og:url will point at a redirect. Use https://www.ndauwosafaris.co.tz.",
  );
}

/**
 * The one hostname every absolute URL is built from: canonicals, `og:url`,
 * `robots.txt`'s sitemap line, every `<loc>` in `sitemap.xml`, the JSON-LD `@id`
 * and `@url` values, and any absolute internal link.
 *
 * It must be the host that answers 200. The apex — `ndauwosafaris.co.tz` — is
 * configured in Vercel to 308 to `www`, so pointing this at the apex made every
 * canonical, all 46 sitemap URLs and 156 internal links resolve through a
 * redirect, which is what Ahrefs reported as 324 "canonical points to redirect"
 * and 46 "3XX redirect in sitemap". If the Vercel domain policy ever flips back
 * to apex-primary, this value has to flip with it, or the same 200+ errors
 * reappear on the next crawl.
 */
export const SITE_URL = parsedSiteUrl.origin;
export const SITE_URL_OBJECT = new URL(SITE_URL);
