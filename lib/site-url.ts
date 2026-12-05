const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://ndauwosafaris.co.tz";
const normalizedSiteUrl = /^[a-z][a-z\d+.-]*:\/\//i.test(configuredSiteUrl)
  ? configuredSiteUrl
  : `https://${configuredSiteUrl}`;
const parsedSiteUrl = new URL(normalizedSiteUrl);

if (parsedSiteUrl.protocol !== "https:" && parsedSiteUrl.protocol !== "http:") {
  throw new Error("NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.");
}

export const SITE_URL = parsedSiteUrl.origin;
export const SITE_URL_OBJECT = new URL(SITE_URL);
