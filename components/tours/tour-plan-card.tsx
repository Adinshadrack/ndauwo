import { MessageCircle } from "lucide-react";

import { CtaLink } from "@/components/ui/cta";
import {
  formatAvailabilityStatus,
  type ResolvedPricingTier,
} from "@/lib/format";

interface TourPlanCardProps {
  priceLabel: string;
  pricingTiers?: ResolvedPricingTier[];
  availabilityStatus?: string;
  priceValidity?: string;
  enquiryHref: string;
  whatsappHref: string | null;
  /** Carried into the enquiry event so intent is attributable to a programme. */
  tourName?: string;
}

/** The dark rail card: tiered pricing display and two ways to start a conversation. */
export function TourPlanCard({
  priceLabel,
  pricingTiers = [],
  availabilityStatus,
  priceValidity,
  enquiryHref,
  whatsappHref,
  tourName,
}: TourPlanCardProps) {
  const statusLabel = formatAvailabilityStatus(availabilityStatus);

  return (
    <div className="rounded-[20px] bg-pine px-6 pb-5 pt-6 text-white shadow-[0_24px_50px_-28px_rgba(11,30,17,0.9)]">
      <div className="flex items-center justify-between gap-3">
        <p className="type-badge text-white/55">
          {pricingTiers.length > 0 ? "Indicative price" : "Starting from"}
        </p>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[10px] font-semibold text-white/85">
          <span
            className="h-1.5 w-1.5 rounded-full bg-[#6ee7a8]"
            aria-hidden="true"
          />
          {statusLabel}
        </span>
      </div>

      {pricingTiers.length > 0 ? (
        <dl className="mt-3.5 space-y-2 border-y border-white/12 py-3">
          {pricingTiers.map((tier) => (
            <div
              key={tier.tier}
              className="flex items-baseline justify-between gap-3"
            >
              <dt className="text-[12.5px] font-semibold text-white/75">
                {tier.tier}
              </dt>
              <dd className="font-tour text-[1.05rem] font-bold text-white">
                {tier.rangeLabel}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="type-price text-[28px] text-white">{priceLabel}</span>
          <span className="whitespace-nowrap text-[11px] text-white/55">
            per person
          </span>
        </div>
      )}

      {priceValidity && (
        <p className="mt-2.5 text-[11px] text-white/60">
          Validity: {priceValidity}
        </p>
      )}

      <div className="mt-[18px] flex flex-col gap-2.5">
        <CtaLink
          href={enquiryHref}
          shape="pill"
          className="h-[46px] w-full text-[13px]"
          analytics={{
            event: "tour_inquiry_click",
            label: "tour_plan_card",
            tourName,
          }}
        >
          Enquire about this safari
        </CtaLink>

        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            data-track-label="tour_plan_card_whatsapp"
            className="pill pill-cream h-[46px] w-full text-[13px]"
          >
            <MessageCircle
              className="h-4 w-4"
              strokeWidth={1.9}
              aria-hidden="true"
            />
            WhatsApp us
          </a>
        )}
      </div>

      <p className="mt-3 text-[10px] leading-[1.6] text-white/50">
        Indicative planning ranges only — never an auto-bookable rate. We reply
        with a supplier-backed quotation for your dates.
      </p>
    </div>
  );
}
