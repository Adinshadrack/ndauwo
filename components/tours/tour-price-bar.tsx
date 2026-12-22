import { CtaLink } from "@/components/ui/cta";
import type { ResolvedPricingTier } from "@/lib/format";

interface TourPriceBarProps {
  priceLabel: string;
  pricingTiers?: ResolvedPricingTier[];
  priceNote?: string;
  priceValidity?: string;
  enquiryHref: string;
  /** Carried into the enquiry event so intent is attributable to a programme. */
  tourName?: string;
}

/**
 * Price tiers (or fallback single price), stored pricing note and the enquiry
 * action in one bar. Draft planning ranges are never presented as instant
 * bookable prices.
 */
export function TourPriceBar({
  priceLabel,
  pricingTiers = [],
  priceNote,
  priceValidity,
  enquiryHref,
  tourName,
}: TourPriceBarProps) {
  return (
    <section className="container-page pt-8 sm:pt-11">
      <div className="surface-card grid gap-5 px-6 py-5 sm:py-[22px] lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-[26px]">
        <div className="space-y-3">
          {pricingTiers.length > 0 ? (
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="type-badge text-ink-soft">
                  Pricing display (per person)
                </p>
                {priceValidity && (
                  <span className="count-chip">{priceValidity}</span>
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap gap-3">
                {pricingTiers.map((tier) => (
                  <div
                    key={tier.tier}
                    className="rounded-xl border border-ink/8 bg-stone-soft px-4 py-2.5"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                      {tier.tier}
                    </p>
                    <p className="mt-1 font-tour text-[1.15rem] font-bold leading-none text-ink">
                      {tier.rangeLabel}
                    </p>
                    {tier.notes && (
                      <p className="mt-1 text-[10.5px] text-ink-muted">
                        {tier.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <span className="type-price text-[26px] text-ink">
                {priceLabel}
              </span>
              <p className="mt-2 text-[11.5px] text-ink-soft">per person</p>
            </div>
          )}

          {priceNote && (
            <p className="max-w-[70ch] text-[12.5px] leading-[1.7] text-ink-muted">
              {priceNote}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 lg:justify-end">
          <p className="text-[11px] leading-snug text-ink-soft">
            Enquiry-only · Final quotation on request
          </p>

          <CtaLink
            href={enquiryHref}
            variant="dark"
            shape="pill"
            analytics={{
              event: "tour_inquiry_click",
              label: "tour_price_bar",
              tourName,
            }}
          >
            Enquire
          </CtaLink>
        </div>
      </div>
    </section>
  );
}
