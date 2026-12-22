import { SITE_URL } from "@/lib/site-url";

/**
 * Brand strings shared by the Metadata API, the sitemap, JSON-LD and the
 * generated Open Graph cards. Keeping them here stops the title and the
 * organisation schema from drifting apart.
 */
export const SITE_NAME = "Ndauwo Safaris";
export const SITE_TAGLINE = "Tanzania Safari Tours";
/**
 * Home page title. Leads with the phrase people actually search ("Tanzania
 * safari tours") rather than the brand, which nobody searches for yet.
 */
export const SITE_DEFAULT_TITLE = `Tanzania Safari Tours & Packages | ${SITE_NAME}`;
/**
 * Kept under 158 characters, the point where Google truncates a description.
 * The previous wording ran to 189 and was the one description Ahrefs flagged as
 * too long on the live site.
 */
export const SITE_DEFAULT_DESCRIPTION =
  "Private Tanzania safaris from Arusha to the Serengeti, Ngorongoro Crater, Tarangire and Kilimanjaro. Compare programmes by days and price; ask for a quote.";

/**
 * Root keyword set. Kept short and specific: search engines read the page, so
 * these exist for verticals that still consume the tag, not as a ranking lever.
 */
export const SITE_KEYWORDS = [
  "Tanzania safari tours",
  "Tanzania safari packages",
  "Serengeti safari",
  "Ngorongoro Crater tour",
  "Tarangire safari",
  "Kilimanjaro trekking",
  "Arusha safari operator",
  "private safari Tanzania",
  "Ndauwo Safaris",
];

/** Where the agency is based; used by the organisation schema. */
export const SITE_ORIGIN = {
  locality: "Arusha",
  country: "TZ",
} as const;

/**
 * Palette mirrored from `app/[locale]/globals.css`. The Open Graph renderer
 * cannot read CSS custom properties, so the values are repeated here.
 */
export const BRAND_COLORS = {
  forest: "#16361f",
  pine: "#1b291e",
  ivory: "#fcfaf4",
  orange: "#f67a05",
  gold: "#c19a6b",
  sand: "#ede1cf",
  white: "#ffffff",
} as const;

/** Resolves a CMS or public-folder path to an absolute URL. */
export function absoluteAssetUrl(path: string): string {
  if (/^[a-z][a-z\d+.-]*:\/\//i.test(path)) {
    return path;
  }

  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
