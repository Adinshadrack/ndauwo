import type { Metadata } from "next";

import {
  LegalAsideCard,
  LegalDocument,
  type LegalSection,
} from "@/components/legal/legal-document";
import { ImageCta } from "@/components/ui/image-cta";
import { PhotoHero } from "@/components/ui/photo-hero";
import { getSiteSettings } from "@/lib/api/settings";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return buildPageMetadata({
    locale,
    path: "/terms",
    title: "Terms & Conditions",
    description:
      "Read the terms and conditions governing safari inquiries, bookings, payments, cancellations, and travel with Ndauwo Safaris.",
  });
}

const LAST_UPDATED = "December 2026";

const termsSections: readonly LegalSection[] = [
  {
    id: "general",
    title: "General terms",
    paragraphs: [
      "These Terms and Conditions apply to safari inquiries, reservations, bookings and travel arrangements made with Ndauwo Safaris.",
      "By requesting or confirming a safari with us, you acknowledge that you have read, understood and agreed to these terms.",
      "Safari itineraries, accommodation, transportation and activities may vary depending on availability, weather, park regulations and other circumstances beyond our reasonable control.",
    ],
  },
  {
    id: "booking",
    title: "Safari inquiries & booking confirmation",
    paragraphs: [
      "Submitting an inquiry through our website does not automatically constitute a confirmed booking.",
      "A booking becomes confirmed only after Ndauwo Safaris has confirmed the arrangements and any required deposit or payment has been received.",
      "Safari prices and availability may change before a booking is confirmed. We will communicate any applicable changes before requesting confirmation.",
    ],
  },
  {
    id: "payments",
    title: "Prices & payments",
    paragraphs: [
      "Safari prices will be communicated to the client as part of the quotation or booking process.",
      "Any deposit, balance or payment deadline applicable to a booking will be communicated before the booking is confirmed.",
      "Certain costs may not be included in the quoted safari price. These can include personal expenses, international flights, visas, travel insurance, tips and other items specifically excluded from the itinerary.",
      "Clients are responsible for ensuring that payments are made using the agreed payment method and within the applicable deadlines.",
    ],
  },
  {
    id: "cancellation",
    title: "Booking cancellation",
    paragraphs: [
      "All cancellation requests must be submitted in writing by email or through Ndauwo Safaris’ official communication channels. The cancellation date is the date Ndauwo Safaris receives the written request.",
      "Cancellation fees are calculated against the total value of the confirmed booking: 60 days or more before departure, 20%; 30–59 days, 30%; 15–29 days, 50%; 7–14 days, 75%; and 0–6 days, 100%. No-shows are charged 100%.",
    ],
  },
  {
    id: "supplier-costs",
    title: "Non-refundable costs",
    paragraphs: [
      "Accommodation, domestic flights, park reservations, permits and third-party bookings may be subject to non-refundable supplier charges.",
      "Where documented non-refundable supplier charges exceed the applicable cancellation fee, additional deductions may be made only when supported by the supplier charges and disclosed to the client. No cost will be charged twice.",
    ],
  },
  {
    id: "refunds",
    title: "Refunds",
    paragraphs: [
      "Eligible refunds are processed after cancellation charges and applicable non-refundable expenses have been calculated. Refunds will be returned through the original payment method wherever reasonably possible.",
      "Applicable bank transfer and currency conversion charges may be deducted. The client will receive a written breakdown of the refund calculation.",
    ],
  },
  {
    id: "amendments",
    title: "Booking amendments",
    paragraphs: [
      "Requests to change confirmed travel dates, accommodation, destinations or the number of participants must be submitted in writing. Amendments are subject to availability, and a reasonable administrative fee may apply.",
      "The client is responsible for additional supplier charges resulting from requested changes. Changes made close to departure may be subject to cancellation charges.",
    ],
  },
  {
    id: "cancellation-by-company",
    title: "Cancellation by Ndauwo Safaris",
    paragraphs: [
      "If Ndauwo Safaris cancels a confirmed safari for reasons within its control, we will offer the client an alternative arrangement or an appropriate refund in accordance with the applicable agreement and law.",
    ],
  },
  {
    id: "force-majeure",
    title: "Force majeure",
    paragraphs: [
      "Ndauwo Safaris is not responsible for circumstances beyond its reasonable control, including extreme weather, natural disasters, government restrictions, civil unrest or other unforeseen events.",
      "We will make reasonable efforts to arrange alternative services, reschedule the trip or process eligible refunds, taking into account actual recoverable and non-recoverable costs.",
    ],
  },
  {
    id: "itineraries",
    title: "Safari itineraries",
    paragraphs: [
      "We make reasonable efforts to operate safaris according to the agreed itinerary. However, safari conditions can change due to weather, wildlife movements, road conditions, park regulations, safety considerations or other circumstances.",
      "Ndauwo Safaris reserves the right to make reasonable changes to an itinerary where necessary for operational, environmental or safety reasons.",
      "Any significant changes will be communicated to the client where reasonably possible.",
    ],
  },
  {
    id: "responsibilities",
    title: "Traveller responsibilities",
    paragraphs: [
      "Travellers are responsible for providing accurate information required for their safari arrangements, including names, travel dates and other relevant details.",
      "Travellers are responsible for carrying valid passports, visas, permits, travel documents and any other documentation required for their journey.",
      "Travellers should obtain appropriate travel and medical insurance before travelling.",
      "Guests are expected to follow reasonable instructions from guides, park authorities, accommodation providers and other service providers, particularly where necessary for safety.",
    ],
  },
  {
    id: "health",
    title: "Health & safety",
    paragraphs: [
      "Safari travel involves outdoor activities and environments that may present inherent risks, including wildlife, uneven terrain, weather conditions and remote locations.",
      "Travellers should consider their personal health, fitness, medical requirements and any vaccinations or health precautions recommended for their destination.",
      "Travellers should inform Ndauwo Safaris of any relevant requirements that may affect the safe operation of their safari.",
    ],
  },
  {
    id: "liability",
    title: "Liability",
    paragraphs: [
      "Ndauwo Safaris will take reasonable care in arranging the services included in a confirmed safari.",
      "However, we cannot be responsible for circumstances beyond our reasonable control, including extreme weather, natural events, government restrictions, park closures, delays, illness, accidents, airline disruptions or actions of independent third-party suppliers.",
      "Nothing in these terms is intended to exclude or limit any liability that cannot lawfully be excluded or limited under applicable law.",
    ],
  },
  {
    id: "photography",
    title: "Photography & media",
    paragraphs: [
      "Ndauwo Safaris may use photographs and media created by our team for marketing purposes where appropriate.",
      "We will not intentionally use identifiable images of guests for promotional purposes where consent is required without obtaining the appropriate permission.",
    ],
  },
  {
    id: "law",
    title: "Applicable law & contact",
    paragraphs: [
      "These terms, including the Booking Cancellation, Refund & Amendment Policy, are subject to the applicable laws of the United Republic of Tanzania.",
      "By confirming a booking and making payment, the client acknowledges that they have read, understood and agreed to this policy.",
      "Ndauwo Safaris is based in Arusha, Tanzania. Our website is https://ndauwosafaris.co.tz.",
      "If you have questions about these Terms and Conditions or about a specific safari booking, please contact us before making a payment or confirming your arrangements.",
    ],
  },
] as const;

export default async function TermsPage() {
  const settings = await getSiteSettings();

  return (
    <main className="bg-canvas">
      <PhotoHero
        align="center"
        eyebrow="Legal"
        title="Terms & conditions"
        description="What applies to an inquiry, a confirmed booking, a payment and a cancellation, in the words you can hold us to."
        backdropImage={settings.hero_image_url || undefined}
        meta={[
          `${termsSections.length} sections`,
          `Last updated ${LAST_UPDATED}`,
        ]}
      />

      <LegalDocument
        sections={termsSections}
        updated={LAST_UPDATED}
        crossLink={{ label: "Privacy policy", href: "/privacy" }}
        aside={
          <LegalAsideCard
            eyebrow="Before you book"
            title="Ask before you pay."
            action={{ label: "Contact the team", href: "/contact" }}
          >
            Read these terms before confirming a safari or making a payment, and
            put any question to us first. We answer in writing.
          </LegalAsideCard>
        }
      />

      <ImageCta
        imageUrl={settings.hero_image_url || undefined}
        title="Ask about the terms before anything is paid."
        description="Deposits, date changes, cancellations — put the question to the planner who would run your safari and keep the answer in writing."
        href="/contact"
        ctaLabel="Talk to the team"
        secondary={{ label: "Read the privacy policy", href: "/privacy" }}
        phone={settings.phone || undefined}
      />
    </main>
  );
}
