// app/tours/page.tsx

import type { Metadata } from "next";

import { getSiteSettings } from "@/lib/api/settings";
import { getTours } from "@/lib/api/tours";
import { formatAmount } from "@/lib/format";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { ToursPage } from "@/components/tours/tours-page";

interface ToursPageRouteProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string;
  }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const tours = await getTours().catch(() => []);
  const published = tours.filter((tour) => tour.is_published);
  const prices = published
    .map((tour) => Number(tour.price))
    .filter((price) => Number.isFinite(price) && price > 0);
  const currency = published.find((tour) => tour.currency)?.currency ?? "USD";
  // A real "from" price beats a generic description on a commercial listing.
  const fromPrice =
    prices.length > 0 ? formatAmount(currency, Math.min(...prices)) : "";

  return buildPageMetadata({
    locale,
    path: "/tours",
    title: fromPrice
      ? `Tanzania Safari Packages from ${fromPrice}`
      : "Tanzania Safari Packages & Prices",
    description: `${published.length} private Tanzania safari programmes covering the Serengeti, Ngorongoro Crater, Tarangire and Kilimanjaro. Compare days, parks and per-person prices, then send your dates for a written quote.`,
    keywords: [
      "Tanzania safari packages",
      "Tanzania safari prices",
      "Serengeti safari package",
      "Ngorongoro Crater safari",
    ],
  });
}

export default async function Page({ searchParams }: ToursPageRouteProps) {
  const [{ category }, tours, settings] = await Promise.all([
    searchParams,
    getTours(),
    getSiteSettings(),
  ]);
  const initialCategory = category
    ? tours.find(
        (tour) =>
          tour.category.trim().toLowerCase() === category.trim().toLowerCase()
      )?.category
    : undefined;

  return (
    <ToursPage
      key={initialCategory ?? ""}
      tours={tours}
      initialCategory={initialCategory}
      /* The first programme's photograph opens the page. */
      heroImage={tours[0]?.featured_image || settings.hero_image_url || undefined}
      ctaImage={settings.hero_image_url || undefined}
      phone={settings.phone || undefined}
    />
  );
}
