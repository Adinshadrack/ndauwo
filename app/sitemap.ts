import type { MetadataRoute } from "next";

import { apiFetch, publicEndpoint } from "@/lib/api/client";
import { localePath } from "@/lib/seo/metadata";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site-url";
import type { BlogPost, Destination, TourCategory } from "@/types/api";
import type { Tour } from "@/types/tour";

/** Default-locale URLs are unprefixed, which is what Google should index. */
function url(path: string): string {
  const localized = localePath(routing.defaultLocale, path);

  return localized === "/" ? SITE_URL : `${SITE_URL}${localized}`;
}

function latest(...dates: (string | undefined)[]): Date | undefined {
  const times = dates
    .filter((date): date is string => Boolean(date))
    .map((date) => new Date(date).getTime())
    .filter((time) => !Number.isNaN(time));

  return times.length > 0 ? new Date(Math.max(...times)) : undefined;
}

/**
 * The XML is regenerated at most every five minutes, but the CMS calls below are
 * deliberately uncached.
 *
 * They previously went through the shared `getBlogPosts()`/`getTours()` helpers,
 * which hold a five minute data-cache entry. That entry survived the route's own
 * regeneration, so the sitemap could rebuild (serving `Age: 99`) while still
 * listing a blog from before the latest posts were published — which is exactly
 * how ten published articles failed to appear in it. A sitemap that lags its own
 * regeneration is worse than useless, because it is the file search engines are
 * told to trust for discovery.
 *
 * Uncached here, `revalidate` still bounds how often the whole document is built,
 * so a crawler cannot turn each request into four API calls.
 */
export const revalidate = 300;

/**
 * Served from the app root so it resolves at `/sitemap.xml`, the URL that
 * `robots.ts` advertises.
 *
 * Every CMS call is guarded: a sitemap that omits a section is far better than
 * one that 500s, and this also keeps `next build` alive when the API is asleep.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tours, categories, destinations, posts] = await Promise.all([
    apiFetch<Tour[]>(publicEndpoint("tours"), { cache: "no-store" }).catch(
      () => [],
    ),
    apiFetch<TourCategory[]>(publicEndpoint("categories"), {
      cache: "no-store",
    }).catch(() => []),
    apiFetch<Destination[]>(publicEndpoint("destinations"), {
      cache: "no-store",
    }).catch(() => []),
    apiFetch<BlogPost[]>(publicEndpoint("blog"), { cache: "no-store" }).catch(
      () => [],
    ),
  ]);

  const publishedTours = tours.filter((tour) => tour.is_published);
  const publishedCategories = categories.filter((category) => category.is_published);
  const publishedDestinations = destinations.filter(
    (destination) => destination.is_published,
  );
  const publishedPosts = posts.filter((post) => post.is_published);

  const contentUpdated = latest(
    ...publishedTours.map((tour) => tour.updated_at),
    ...publishedCategories.map((category) => category.updated_at),
    ...publishedPosts.map((post) => post.updated_at),
  );

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: url("/"),
      lastModified: contentUpdated,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: url("/tours"),
      lastModified: latest(...publishedTours.map((tour) => tour.updated_at)),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: url("/categories"),
      lastModified: latest(
        ...publishedCategories.map((category) => category.updated_at),
      ),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: url("/destinations"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: url("/blog"),
      lastModified: latest(...publishedPosts.map((post) => post.updated_at)),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: url("/contact"),
      changeFrequency: "yearly",
      priority: 0.8,
    },
    {
      url: url("/how-it-works"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: url("/about"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: url("/gallery"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: url("/reviews"),
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: url("/faq"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: url("/privacy"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: url("/terms"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const categoryPages: MetadataRoute.Sitemap = publishedCategories.map(
    (category) => ({
      url: url(`/categories/${category.slug}`),
      lastModified: latest(category.updated_at),
      changeFrequency: "weekly",
      priority: 0.85,
    }),
  );

  const tourPages: MetadataRoute.Sitemap = publishedTours.map((tour) => ({
    url: url(`/tours/${tour.slug}`),
    lastModified: latest(tour.updated_at),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const destinationPages: MetadataRoute.Sitemap = publishedDestinations.map(
    (destination) => ({
      url: url(`/destinations/${destination.slug}`),
      changeFrequency: "monthly",
      priority: 0.7,
    }),
  );

  const blogPages: MetadataRoute.Sitemap = publishedPosts.map((post) => ({
    url: url(`/blog/${post.slug}`),
    lastModified: latest(post.updated_at),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    ...staticPages,
    ...categoryPages,
    ...tourPages,
    ...destinationPages,
    ...blogPages,
  ];
}
