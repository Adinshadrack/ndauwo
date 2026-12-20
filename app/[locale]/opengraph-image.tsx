import { getSiteSettings } from "@/lib/api/settings";
import { getTours } from "@/lib/api/tours";
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderOgCard,
} from "@/lib/seo/og-image";

export const alt = "Ndauwo Safaris — Tanzania safari programmes";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

/**
 * Site-wide share card. Any route without its own `opengraph-image` file
 * inherits this one, which is why the copy stays brand-level rather than
 * page-specific.
 */
export default async function Image() {
  const [settings, tours] = await Promise.all([
    getSiteSettings().catch(() => null),
    getTours().catch(() => []),
  ]);

  const published = tours.filter((tour) => tour.is_published);
  const photo =
    published.find((tour) => tour.is_hero_featured)?.featured_image ||
    settings?.hero_image_url ||
    published[0]?.featured_image;

  return renderOgCard({
    eyebrow: "Tailor-made itineraries",
    title: "Tanzania safari programmes",
    meta: [
      published.length > 0
        ? `${published.length} ${published.length === 1 ? "programme" : "programmes"}`
        : "",
      "Private guides",
    ],
    photoUrl: photo,
  });
}
