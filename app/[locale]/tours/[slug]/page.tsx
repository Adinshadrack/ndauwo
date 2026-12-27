import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Reveal } from "@/components/motion/reveal";
import { PhotoGallery } from "@/components/media/photo-gallery";
import { JourneyStrip } from "@/components/tours/journey-strip";
import { RelatedTours } from "@/components/tours/related-tours";
import { RouteMap } from "@/components/tours/route-map";
import { TourHero } from "@/components/tours/tour-hero";
import { TourHighlightsCard } from "@/components/tours/tour-highlights-card";
import { TourOverviewCard } from "@/components/tours/tour-overview-card";
import { TourEnquiryBar } from "@/components/tours/tour-enquiry-bar";
import { TourFaq } from "@/components/tours/tour-faq";
import { TourNextSteps } from "@/components/tours/tour-next-steps";
import { TourPlanCard } from "@/components/tours/tour-plan-card";
import { TourPriceBar } from "@/components/tours/tour-price-bar";
import { TourScope } from "@/components/tours/tour-scope";
import { ImageCta } from "@/components/ui/image-cta";
import {
  formatAmount,
  getTourPricingTiers,
  tourDuration,
} from "@/lib/format";
import { getSiteSettings } from "@/lib/api/settings";
import { getTour, getTours } from "@/lib/api/tours";
import { isApiNotFound } from "@/lib/api/client";
import {
  ARUSHA_ORIGIN,
  coordinatesForPlace,
  openStreetMapLink,
} from "@/lib/map/places";
import { JsonLd } from "@/components/seo/json-ld";
import {
  RelatedLinks,
  type RelatedLinkItem,
} from "@/components/seo/related-links";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  breadcrumbSchema,
  faqPageSchema,
  tourProductSchema,
} from "@/lib/seo/schema";
import { tourFaqs } from "@/lib/tours/tour-faq";

type TourDetailsPageProps = {
  params: Promise<{
    slug: string;
    locale: string;
  }>;
};

export async function generateStaticParams() {
  const tours = await getTours();

  return tours.map((tour) => ({
    slug: tour.slug,
  }));
}

export async function generateMetadata({
  params,
}: TourDetailsPageProps): Promise<Metadata> {
  const { slug, locale } = await params;

  let tour;

  try {
    tour = await getTour(slug);
  } catch (error) {
    if (isApiNotFound(error)) notFound();
    throw error;
  }

  if (!tour.is_published) notFound();

  const duration = tourDuration(tour);
  const price =
    tour.price && Number(tour.price) > 0
      ? formatAmount(tour.currency, tour.price)
      : "";

  return buildPageMetadata({
    locale,
    path: `/tours/${tour.slug}`,
    /*
     * Duration and price are the two facts the search result has to carry: the
     * root template appends the brand, so they lead instead.
     */
    title: [
      tour.name,
      [
        duration.days > 0
          ? `${duration.days} ${duration.days === 1 ? "Day" : "Days"}`
          : null,
        price ? `from ${price}` : null,
      ]
        .filter(Boolean)
        .join(" "),
    ]
      .filter(Boolean)
      .join(": "),
    description: [
      tour.short_description?.trim(),
      duration.days > 0 ? `${duration.label}.` : null,
      price ? `${price} per person.` : null,
      tour.destination?.name ? `Departs Arusha for ${tour.destination.name}.` : null,
    ]
      .filter(Boolean)
      .join(" ")
      .slice(0, 320),
    keywords: [
      tour.name,
      tour.destination?.name ? `${tour.destination.name} safari` : "",
      tour.category ? `${tour.category} Tanzania` : "",
      "Tanzania safari package",
    ].filter(Boolean),
  });
}

export default async function TourDetailsPage({
  params,
}: TourDetailsPageProps) {
  const { slug, locale } = await params;

  let tour;

  try {
    tour = await getTour(slug);
  } catch (error) {
    if (isApiNotFound(error)) notFound();
    throw error;
  }

  if (!tour || !tour.is_published) {
    notFound();
  }

  const [settings, tours] = await Promise.all([getSiteSettings(), getTours()]);

  const relatedTours = tours
    .filter((item) => item.slug !== tour.slug)
    .slice(0, 3);

  const duration = tourDuration(tour);
  const pricingTiers = getTourPricingTiers(tour);
  const priceLabel =
    tour.price && Number(tour.price) > 0
      ? formatAmount(tour.currency, tour.price)
      : "Price on request";
  const enquiryHref = `/contact?tour=${encodeURIComponent(tour.slug)}`;

  const whatsappNumber = settings.whatsapp?.replace(/\D/g, "");
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        `Hello Ndauwo Safaris, I'd like to ask about ${tour.name}.`,
      )}`
    : null;

  // Questions this programme can answer from its own record; empty fields
  // produce no question rather than a placeholder.
  const faqs = tourFaqs(tour);

  // The API does not carry coordinates yet; the known places resolve locally
  // and anything else falls back to the departure pin only.
  const destinationCoordinates = coordinatesForPlace(tour.destination?.name);
  const destination =
    tour.destination && destinationCoordinates
      ? { name: tour.destination.name, ...destinationCoordinates }
      : null;
  const mapPoints = destination ? [ARUSHA_ORIGIN, destination] : [ARUSHA_ORIGIN];

  // Contextual links out of this programme into the guide pages that answer the
  // next question a traveller asks, all with descriptive anchor text.
  const relatedLinks: RelatedLinkItem[] = [
    ...(tour.destination?.slug
      ? [
          {
            label: `${tour.destination.name} safari guide`,
            href: `/destinations/${tour.destination.slug}`,
            description: "Where it is, when to go and what the programmes cover.",
          },
        ]
      : []),
    ...(tour.tour_category?.slug
      ? [
          {
            label: `${tour.tour_category.name} safaris`,
            href: `/categories/${tour.tour_category.slug}`,
            description: "Other programmes in this travel style.",
          },
        ]
      : []),
    {
      label: "All Tanzania safari packages",
      href: "/tours",
      description: "Compare every programme by days and price.",
    },
  ];

  return (
    <main className="bg-canvas">
      <JsonLd data={tourProductSchema(tour, locale)} />
      <JsonLd
        data={breadcrumbSchema(
          [
            { name: "Home", path: "/" },
            { name: "Safari programmes", path: "/tours" },
            { name: tour.name, path: `/tours/${tour.slug}` },
          ],
          locale,
        )}
      />
      {faqs.length > 0 ? (
        <JsonLd
          data={faqPageSchema(faqs, locale, `/tours/${tour.slug}`)}
        />
      ) : null}
      <TourHero tour={tour} durationLabel={duration.label} />

      {(tour.price || pricingTiers.length > 0) && (
        <TourPriceBar
          priceLabel={priceLabel}
          pricingTiers={pricingTiers}
          priceNote={tour.price_note || undefined}
          priceValidity={tour.price_validity || undefined}
          enquiryHref={enquiryHref}
          tourName={tour.name}
        />
      )}

      <div className="mt-8 bg-sand-muted py-16 sm:mt-11 lg:py-[72px]">
        <div className="container-page grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_352px] lg:gap-9">
          <Reveal className="flex flex-col gap-6">
            <TourOverviewCard tour={tour} durationLabel={duration.label} />
            <TourHighlightsCard highlights={tour.highlights} />
          </Reveal>

          <Reveal as="aside" className="flex flex-col gap-5" delay={0.12}>
            <RouteMap
              origin={ARUSHA_ORIGIN}
              destination={destination}
              caption={
                destination
                  ? `${ARUSHA_ORIGIN.name} to ${
                      tour.destination?.name ?? destination.name
                    }`
                  : `Departures from ${ARUSHA_ORIGIN.name}`
              }
              largerMapHref={openStreetMapLink(mapPoints)}
            />

            {/*
              The price card is the sticky element, not the whole rail: map plus
              card plus links measured ~1092px against a 900px laptop viewport,
              so `sticky` on the aside never engaged and the price scrolled away
              while the itinerary was being read.
            */}
            <div className="lg:sticky lg:top-[130px]">
              <TourPlanCard
                priceLabel={priceLabel}
                pricingTiers={pricingTiers}
                availabilityStatus={tour.availability_status}
                priceValidity={tour.price_validity || undefined}
                enquiryHref={enquiryHref}
                whatsappHref={whatsappHref}
                tourName={tour.name}
              />
            </div>

            <RelatedLinks
              title="Where this goes"
              links={relatedLinks}
              tone="card"
            />
          </Reveal>
        </div>
      </div>

      <PhotoGallery
        images={tour.gallery_images}
        fallbackImage={tour.featured_image || undefined}
        fallbackCaption={tour.name}
        subject={tour.name}
        title={`Scenes from ${tour.name}`}
      />

      {tour.itinerary.length > 0 && (
        <Reveal className="container-page py-16 lg:py-[72px]">
          <JourneyStrip itinerary={tour.itinerary} dayCount={duration.days} />
        </Reveal>
      )}

      <Reveal>
        <TourScope
          included={tour.included}
          excluded={tour.excluded}
          photo={tour.featured_image || undefined}
          asidePhoto={settings.hero_image_url || undefined}
        />
      </Reveal>

      <Reveal>
        <TourFaq faqs={faqs} />
      </Reveal>

      <Reveal>
        <TourNextSteps tourName={tour.name} enquiryHref={enquiryHref} />
      </Reveal>

      <Reveal>
        <RelatedTours tours={relatedTours} className="py-16 lg:py-20" />
      </Reveal>

      {/*
        The same photography band that closes the listings: the footer opens
        with a forest block, so a plain green section here read as one slab.
      */}
      <ImageCta
        imageUrl={settings.hero_image_url}
        title="Plan this safari"
        description={`Send your travel dates for ${tour.name} and we reply with availability, accommodation options and a final quotation.`}
        href={enquiryHref}
        ctaLabel="Send an enquiry"
        secondary={{ label: "Browse safaris", href: "/tours" }}
        phone={settings.phone}
        tone="sand"
        analytics={{
          event: "tour_inquiry_click",
          label: "tour_closing_band",
          tourName: tour.name,
        }}
      />

      <TourEnquiryBar
        tourName={tour.name}
        priceLabel={priceLabel}
        enquiryHref={enquiryHref}
        whatsappHref={whatsappHref}
      />
    </main>
  );
}
