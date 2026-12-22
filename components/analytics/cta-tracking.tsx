"use client";

import { useEffect } from "react";

import {
  ANALYTICS_EVENTS,
  trackEvent,
  type AnalyticsEventName,
} from "@/lib/analytics/events";

const KNOWN_EVENTS = new Set<string>(Object.values(ANALYTICS_EVENTS));

function isKnownEvent(value: string | undefined): value is AnalyticsEventName {
  return typeof value === "string" && KNOWN_EVENTS.has(value);
}

/** A WhatsApp link that actually opens a chat, not the "share this page" intent. */
function isConversationLink(href: string): boolean {
  const chat = /^https:\/\/(?:wa\.me|api\.whatsapp\.com)\//.test(href);

  // `wa.me/?text=…` is the contact picker used by the blog share row. Counting
  // it as a WhatsApp enquiry would inflate the most important number on the
  // site with readers who shared an article.
  return chat && !/^https:\/\/wa\.me\/\?/.test(href);
}

function describe(anchor: HTMLAnchorElement): string {
  const explicit = anchor.dataset.trackLabel?.trim();

  if (explicit) {
    return explicit;
  }

  const text = anchor.textContent?.replace(/\s+/g, " ").trim();

  return (text || anchor.getAttribute("aria-label") || "").slice(0, 80);
}

/**
 * One delegated listener for every outbound contact action.
 *
 * Listening on the document instead of instrumenting each link keeps the
 * header, footer and every server-rendered card untouched — no component has to
 * become a client component just to be measured. The listener runs in the
 * capture phase so it fires before a client-side navigation unmounts the
 * anchor, and it never calls `preventDefault`: the visitor always reaches
 * WhatsApp, their dialler or their mail client.
 */
export function CtaTracking() {
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const origin = event.target;

      if (!(origin instanceof Element)) {
        return;
      }

      const anchor = origin.closest("a[href]");

      if (!(anchor instanceof HTMLAnchorElement) || anchor.dataset.track === "none") {
        return;
      }

      const href = anchor.getAttribute("href") ?? "";
      const buttonLocation = describe(anchor);
      const tourName = anchor.dataset.tour?.trim();
      const destinationName = anchor.dataset.destination?.trim();

      const shared = {
        button_location: buttonLocation,
        link_url: href,
        ...(tourName ? { tour_name: tourName } : {}),
        ...(destinationName ? { destination_name: destinationName } : {}),
      };

      // An explicit `data-track` wins: the author knows what the click means.
      const explicit = anchor.dataset.track;

      if (isKnownEvent(explicit)) {
        trackEvent(explicit, shared);
        return;
      }

      if (isConversationLink(href)) {
        trackEvent(ANALYTICS_EVENTS.whatsappClick, shared);
        return;
      }

      if (href.startsWith("tel:")) {
        trackEvent(ANALYTICS_EVENTS.phoneClick, shared);
        return;
      }

      if (href.startsWith("mailto:")) {
        trackEvent(ANALYTICS_EVENTS.emailClick, shared);
      }
    }

    document.addEventListener("click", handleClick, true);

    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  return null;
}
