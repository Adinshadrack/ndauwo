import type { Metadata } from "next";

import { getDestinations } from "@/lib/api/destinations";
import { getSiteSettings } from "@/lib/api/settings";
import { DestinationsPage } from "@/components/destinations/destinations-page";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return buildPageMetadata({
    locale,
    path: "/destinations",
    title: "Tanzania Safari Destinations",
    description:
      "Where our safaris go: the Serengeti, Ngorongoro Crater, Tarangire, Lake Manyara, Arusha National Park and Kilimanjaro, each with the programmes that reach it.",
    keywords: [
      "Serengeti National Park",
      "Ngorongoro Crater",
      "Tarangire National Park",
      "Tanzania safari parks",
    ],
  });
}

interface DestinationsPageRouteProps {
  searchParams: Promise<{
    region?: string;
  }>;
}

export default async function DestinationsPageRoute({
  searchParams,
}: DestinationsPageRouteProps) {
  const [{ region }, destinations, settings] = await Promise.all([
    searchParams,
    getDestinations(),
    getSiteSettings(),
  ]);
  const filteredDestinations = region
    ? destinations.filter(
        (destination) =>
          destination.region.trim().toLowerCase() === region.trim().toLowerCase()
      )
    : destinations;

  return (
    <DestinationsPage
      destinations={filteredDestinations}
      /* The first park photograph opens the page; the count stays live. */
      heroImage={destinations[0]?.image_url || settings.hero_image_url || undefined}
      ctaImage={settings.hero_image_url || undefined}
      phone={settings.phone || undefined}
    />
  );
}
