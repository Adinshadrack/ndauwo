import type { Testimonial } from "@/types/api";

export interface PlatformReviewSummary {
  platform: Testimonial["platform"];
  count: number;
  average: number;
}

export interface ReviewSummary {
  count: number;
  average: number;
  href: string;
  platforms: PlatformReviewSummary[];
}

const PLATFORM_LABELS: Record<Testimonial["platform"], string> = {
  tripadvisor: "TripAdvisor",
  google: "Google",
  safaribookings: "SafariBookings",
  direct: "guest",
};

export function platformLabel(platform: Testimonial["platform"]): string {
  return PLATFORM_LABELS[platform] ?? "Guest";
}

/** Only reviews that are published and carry a usable score count towards a claim. */
function scored(testimonials: Testimonial[] | null | undefined): Testimonial[] {
  return (testimonials ?? []).filter((testimonial) => {
    if (!testimonial || testimonial.is_published === false) return false;

    const rating = Number(testimonial.rating);

    return Number.isFinite(rating) && rating > 0;
  });
}

function mean(values: number[]): number {
  if (values.length === 0) return 0;

  const total = values.reduce((sum, value) => sum + value, 0);

  return Math.round((total / values.length) * 10) / 10;
}

/**
 * The numbers the site is allowed to print.
 *
 * The header used to hardcode "★★★★☆ Based on 200 reviews" for both TripAdvisor
 * and Google, backed by nothing. Everything here comes from the published CMS
 * reviews, and returns `null` rather than a number when there are none — so a
 * rating can never render without data behind it.
 */
export function reviewSummary(
  testimonials: Testimonial[] | null | undefined,
): ReviewSummary | null {
  const published = scored(testimonials);

  if (published.length === 0) {
    return null;
  }

  const byPlatform = new Map<Testimonial["platform"], number[]>();

  for (const testimonial of published) {
    const rating = Number(testimonial.rating);
    const existing = byPlatform.get(testimonial.platform);

    if (existing) {
      existing.push(rating);
    } else {
      byPlatform.set(testimonial.platform, [rating]);
    }
  }

  const platforms: PlatformReviewSummary[] = Array.from(byPlatform.entries())
    .map(([platform, ratings]) => ({
      platform,
      count: ratings.length,
      average: mean(ratings),
    }))
    // Biggest source first, so the header shows the review body that matters most.
    .sort((a, b) => b.count - a.count);

  return {
    count: published.length,
    average: mean(published.map((testimonial) => Number(testimonial.rating))),
    href: "/reviews",
    platforms,
  };
}

/** One decimal, always — "5" reads like a placeholder, "4.8" reads like a score. */
export function formatAverage(average: number): string {
  return average.toFixed(1);
}
