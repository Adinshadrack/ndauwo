import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DestinationDetail } from "@/components/destinations/destination-detail";
import { JsonLd } from "@/components/seo/json-ld";
import {
  getDestination,
  getDestinations,
} from "@/lib/api/destinations";
import { getSiteSettings } from "@/lib/api/settings";
import { getTours } from "@/lib/api/tours";
import { isApiNotFound } from "@/lib/api/client";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema } from "@/lib/seo/schema";

interface DestinationDetailPageProps {
  params: Promise<{
    slug: string;
    locale: string;
  }>;
}

export async function generateStaticParams() {
  const destinations = await getDestinations();

  return destinations.map((destination) => ({
    slug: destination.slug,
  }));
}

export async function generateMetadata({
  params,
}: DestinationDetailPageProps): Promise<Metadata> {
  const { slug, locale } = await params;

  let destination;

  try {
    destination = await getDestination(slug);
  } catch (error) {
    if (isApiNotFound(error)) notFound();
    throw error;
  }

  if (!destination.is_published) notFound();

  const tours = await getTours().catch(() => []);
  const programmeCount = tours.filter(
    (tour) =>
      tour.destination?.id === destination.id ||
      tour.destination?.slug === destination.slug,
  ).length;

  const summary = destination.description?.replace(/\s+/g, " ").trim() ?? "";

  return buildPageMetadata({
    locale,
    path: `/destinations/${destination.slug}`,
    // The root template appends " | Ndauwo Safaris".
    title: `${destination.name}: Safari Guide & Tours`,
    description: [
      destination.region ? `${destination.region}.` : null,
      summary.length > 0 ? summary.slice(0, 180) : null,
      programmeCount > 0
        ? `${programmeCount} ${programmeCount === 1 ? "safari" : "safaris"} reach it from Arusha.`
        : null,
    ]
      .filter(Boolean)
      .join(" "),
    keywords: [
      destination.name,
      `${destination.name} safari`,
      destination.region ? `${destination.region} Tanzania` : "",
      "Tanzania safari destinations",
    ].filter(Boolean),
  });
}

export default async function DestinationDetailPage({
  params,
}: DestinationDetailPageProps) {
  const { slug, locale } = await params;

  let destination;

  try {
    destination = await getDestination(slug);
  } catch (error) {
    if (isApiNotFound(error)) notFound();
    throw error;
  }

  if (!destination || !destination.is_published) notFound();

  const [tours, settings] = await Promise.all([getTours(), getSiteSettings()]);

  const relatedTours = tours.filter(
    (tour) =>
      tour.destination?.id === destination.id ||
      tour.destination?.slug === destination.slug
  );

  return (
    <>
      <JsonLd
        data={breadcrumbSchema(
          [
            { name: "Home", path: "/" },
            { name: "Destinations", path: "/destinations" },
            { name: destination.name, path: `/destinations/${destination.slug}` },
          ],
          locale,
        )}
      />
      <DestinationDetail
        destination={destination}
        tours={relatedTours}
        ctaImage={settings.hero_image_url || undefined}
        phone={settings.phone || undefined}
      />
    </>
  );
}
