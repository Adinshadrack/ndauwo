"use client";

import { usePathname } from "next/navigation";

import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { whatsappDigits } from "@/lib/constants/contact";
import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/types/api";

interface FloatingWhatsAppProps {
  settings: Pick<SiteSettings, "whatsapp">;
}

/** `/tours/<slug>` in any locale, but not the `/tours` listing. */
const TOUR_DETAIL = /(?:^|\/)tours\/[^/]+$/;

export function FloatingWhatsApp({
  settings,
}: FloatingWhatsAppProps) {
  const pathname = usePathname();
  const phone = whatsappDigits(settings.whatsapp);

  if (!phone) return null;

  // A prefilled first message turns a bare chat box into a conversation that
  // already has a subject, and costs the visitor nothing.
  const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(
    "Hello Ndauwo Safaris, I'd like help planning a Tanzania safari.",
  )}`;

  // Programme pages carry their own sticky enquiry rail on mobile; two fixed
  // controls in the same corner would overlap.
  const hiddenOnMobile = TOUR_DETAIL.test(pathname ?? "");

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-track-label="floating_whatsapp"
      aria-label="Chat with Ndauwo Safaris on WhatsApp"
      className={cn(
        "group fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_30px_rgba(0,0,0,0.18)] transition-all duration-300 hover:scale-105 hover:bg-[#20BD5A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25D366] sm:bottom-6 sm:right-6",
        hiddenOnMobile && "max-lg:hidden",
      )}
    >
      <WhatsAppIcon className="h-[22px] w-[22px]" />

      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap border border-black/10 bg-[#FCFAF4] px-3 py-2 text-[10px] font-medium uppercase tracking-[0.12em] text-[#11110F] opacity-0 shadow-sm transition-all duration-300 group-hover:opacity-100 sm:block">
        Chat on WhatsApp
      </span>
    </a>
  );
}

