import type {
  BlogPosting,
  BreadcrumbList,
  FAQPage,
  ListItem,
  Offer,
  Organization,
  Product,
  WebSite,
  WithContext,
} from "schema-dts";

import { SITE_URL } from "@/lib/site-url";
import { absoluteUrl } from "@/lib/seo/metadata";
import {
  absoluteAssetUrl,
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_ORIGIN,
  SITE_TAGLINE,
} from "@/lib/seo/site";
import type { BlogPost, FAQ, SiteSettings } from "@/types/api";
import type { Tour } from "@/types/tour";

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** Collapses CMS rich text into the single-line string schema.org expects. */
function plainText(value: string | undefined, limit = 320): string {
  if (!value) {
    return "";
  }

  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, limit);
}

function toIsoDate(...candidates: (string | undefined)[]): string | undefined {
  for (const candidate of candidates) {
    if (!candidate) {
      continue;
    }

    const parsed = new Date(candidate);

    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }

  return undefined;
}

/** ISO calendar date (`YYYY-MM-DD`), or undefined when the value is not a date. */
function toIsoDateOnly(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = new Date(value);

  return Number.isNaN(parsed.getTime())
    ? undefined
    : parsed.toISOString().slice(0, 10);
}

function imageList(...candidates: (string | undefined)[]): string[] {
  return candidates
    .filter((url): url is string => Boolean(url))
    .map(absoluteAssetUrl);
}

/**
 * The agency itself. `TravelAgency` is a schema.org LocalBusiness subtype, so a
 * single node covers both the organisation and the local-business signals.
 */
export function organizationSchema(
  settings: SiteSettings,
): WithContext<Organization> {
  const sameAs = [settings.facebook_url, settings.instagram_url]
    .filter(Boolean)
    .map((url) => String(url));

  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: SITE_URL,
    description:
      plainText(settings.tagline, 200) || SITE_DEFAULT_DESCRIPTION,
    ...(settings.logo_url ? { logo: absoluteAssetUrl(settings.logo_url) } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: settings.address,
            addressLocality: SITE_ORIGIN.locality,
            addressCountry: SITE_ORIGIN.country,
          },
        }
      : {}),
    areaServed: {
      "@type": "Country",
      name: "Tanzania",
    },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

/** The site entity, linked back to the organisation node by `@id`. */
export function websiteSchema(locale: string): WithContext<WebSite> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    alternateName: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DEFAULT_DESCRIPTION,
    inLanguage: locale,
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export function breadcrumbSchema(
  items: { name: string; path: string }[],
  locale: string,
): WithContext<BreadcrumbList> {
  const itemListElement: ListItem[] = items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: absoluteUrl(locale, item.path),
  }));

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement,
  };
}

/**
 * A safari is sold as a priced package, so the `Product` + `Offer` pair is what
 * makes the price eligible for a product snippet. The itinerary itself rides
 * along as `additionalProperty`-free prose in the description.
 */
export function tourProductSchema(
  tour: Tour,
  locale: string,
): WithContext<Product> {
  const url = absoluteUrl(locale, `/tours/${tour.slug}`);
  const price = Number(tour.price);
  const priceValidUntil = toIsoDateOnly(tour.price_validity);
  const images = imageList(tour.featured_image);

  for (const image of tour.gallery_images ?? []) {
    if (image.url) {
      images.push(absoluteAssetUrl(image.url));
    }
  }

  const offers: Offer | undefined =
    Number.isFinite(price) && price > 0
      ? {
          "@type": "Offer",
          price: price.toFixed(2),
          priceCurrency: tour.currency || "USD",
          availability:
            tour.availability_status &&
            /full|closed|sold/i.test(tour.availability_status)
              ? "https://schema.org/SoldOut"
              : "https://schema.org/InStock",
          url,
          // The CMS stores free text here ("Jan-Dec 2026"), but schema.org wants
          // an ISO date; anything unparseable is dropped rather than invalid
          // enough to disqualify the offer.
          ...(priceValidUntil ? { priceValidUntil } : {}),
        }
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: tour.name,
    description:
      plainText(tour.short_description) ||
      plainText(tour.description) ||
      `${tour.name} — a guided Tanzania safari with ${SITE_NAME}.`,
    url,
    ...(images.length ? { image: images } : {}),
    ...(tour.package_code ? { sku: tour.package_code } : {}),
    ...(tour.category ? { category: tour.category } : {}),
    brand: { "@type": "Brand", name: SITE_NAME },
    ...(offers ? { offers } : {}),
  };
}

export function blogPostingSchema(
  post: BlogPost,
  locale: string,
): WithContext<BlogPosting> {
  const url = absoluteUrl(locale, `/blog/${post.slug}`);
  const published = toIsoDate(post.published_at, post.created_at);
  const modified = toIsoDate(post.updated_at, post.published_at, post.created_at);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title.slice(0, 110),
    description:
      plainText(post.seo_description) ||
      plainText(post.excerpt) ||
      `Read ${post.title} from ${SITE_NAME}.`,
    url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    ...(post.featured_image
      ? { image: [absoluteAssetUrl(post.featured_image)] }
      : {}),
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {}),
    author: {
      "@type": "Person",
      name: post.author || SITE_NAME,
    },
    publisher: { "@id": ORGANIZATION_ID },
    ...(post.category ? { articleSection: post.category } : {}),
    ...(post.reading_minutes
      ? { timeRequired: `PT${Math.max(1, post.reading_minutes)}M` }
      : {}),
    inLanguage: locale,
    isAccessibleForFree: true,
  };
}

/**
 * `path` defaults to the FAQ page, but a programme page carries its own Q&A and
 * needs an `@id` pointing at itself rather than at /faq.
 */
export function faqPageSchema(
  faqs: FAQ[],
  locale: string,
  path = "/faq",
): WithContext<FAQPage> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${absoluteUrl(locale, path)}#faq`,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question" as const,
      name: plainText(faq.question, 200),
      acceptedAnswer: {
        "@type": "Answer" as const,
        text: plainText(faq.answer, 800),
      },
    })),
  };
}
