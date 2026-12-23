import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { CtaLink } from "@/components/ui/cta";
import { ANALYTICS_EVENTS } from "@/lib/analytics/events";

interface TourEnquiryBarProps {
  tourName: string;
  priceLabel: string;
  enquiryHref: string;
  whatsappHref: string | null;
}

/**
 * Mobile-only enquiry rail for a programme page.
 *
 * Analytics for the 90-day window show mobile at 53 of 121 sessions, and on a
 * programme page the sticky rail card holding the two enquiry actions only
 * exists from `lg` up — so a phone visitor could read a whole itinerary and
 * never see the price or a way to ask about it without scrolling back. This
 * bar keeps the price and both actions one thumb away, and reserves its own
 * height so it never covers the footer it sits above.
 *
 * It floats: a full-bleed white strip read as page furniture and its 10px
 * labels disappeared against sunlit photography. As an inset pine card it
 * carries its own edge and a deep contact shadow, so it separates from whatever
 * photograph is behind it, and the gold action is the loudest thing on screen.
 *
 * The floating WhatsApp bubble steps aside on this route (same breakpoint) so
 * the two do not stack on top of each other.
 */
export function TourEnquiryBar({
  tourName,
  priceLabel,
  enquiryHref,
  whatsappHref,
}: TourEnquiryBarProps) {
  return (
    <>
      {/* Reserves the floating card's height plus its bottom margin. */}
      <div aria-hidden="true" className="h-[96px] lg:hidden" />

      <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="mx-auto flex max-w-[560px] items-center gap-2.5 rounded-[18px] border border-white/10 bg-pine px-3 py-2.5 shadow-[0_26px_50px_-10px_rgba(17,17,15,0.9)] ring-1 ring-black/30 backdrop-blur-sm">
          <div className="min-w-0 flex-1 overflow-hidden">
            <p className="truncate text-[9.5px] font-bold uppercase tracking-[0.13em] text-gold-light">
              {tourName}
            </p>
            {/* The price never truncates — only the name above it may. */}
            <p className="mt-0.5 flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-tour text-[15px] font-bold leading-none text-canvas">
                {priceLabel}
              </span>
              <span className="text-[10px] font-semibold text-white/60">
                per person
              </span>
            </p>
          </div>

          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ask about ${tourName} on WhatsApp`}
              data-track-label="tour_sticky_whatsapp"
              className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)] ring-1 ring-white/30 transition-colors hover:bg-[#20BD5A]"
            >
              <WhatsAppIcon className="h-[19px] w-[19px]" />
            </a>
          )}

          <CtaLink
            href={enquiryHref}
            shape="pill"
            arrow={false}
            className="h-11 flex-none px-4 text-[12px]"
            analytics={{
              event: ANALYTICS_EVENTS.tourInquiryClick,
              label: "tour_sticky_bar",
              tourName,
            }}
          >
            Enquire
          </CtaLink>
        </div>
      </div>
    </>
  );
}
