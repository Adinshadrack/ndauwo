import { MessageCircle } from "lucide-react";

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
 * height so it never covers the footer it floats above.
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
      <div aria-hidden="true" className="h-[76px] lg:hidden" />

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/95 px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-14px_36px_-26px_rgba(17,17,15,0.55)] backdrop-blur-sm lg:hidden">
        <div className="mx-auto flex max-w-[560px] items-center gap-2.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[9.5px] font-bold uppercase tracking-[0.13em] text-ink-soft">
              {tourName}
            </p>
            <p className="mt-0.5 flex items-baseline gap-1.5 truncate">
              <span className="font-tour text-[15px] font-bold leading-none text-ink">
                {priceLabel}
              </span>
              <span className="text-[10.5px] font-semibold text-ink-soft">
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
              className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#25D366] text-white transition-colors hover:bg-[#20BD5A]"
            >
              <MessageCircle
                className="h-[18px] w-[18px]"
                strokeWidth={1.9}
                aria-hidden="true"
              />
            </a>
          )}

          <CtaLink
            href={enquiryHref}
            shape="pill"
            arrow={false}
            className="h-11 flex-none px-5 text-[12.5px]"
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
