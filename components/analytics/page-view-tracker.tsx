"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import { ANALYTICS_EVENTS, trackEvent } from "@/lib/analytics/events";

/**
 * Reports a page view for client-side navigations.
 *
 * `gtag('config')` in the root layout fires exactly once, on the initial
 * document load. In an App Router site every subsequent navigation is a client
 * transition that never reloads the document, so without this component every
 * visitor would look like a single-page session — which matches the 450 page
 * views against 123 session starts in the property.
 *
 * The first render is deliberately skipped: that view is already counted.
 */
export function PageViewTracker() {
  const pathname = usePathname();
  const isInitialRender = useRef(true);

  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }

    // Metadata for the new route is committed with its render, but the document
    // title can trail by a frame; reporting after that keeps `page_title` (and
    // therefore the GA4 "Page title" dimension) accurate.
    const timer = window.setTimeout(() => {
      trackEvent(ANALYTICS_EVENTS.pageView);
    }, 120);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
