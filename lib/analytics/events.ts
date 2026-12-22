/**
 * The single contract every conversion event goes through.
 *
 * GA4 is bootstrapped once in `app/[locale]/layout.tsx` with `gtag('config')`.
 * That call only records the page view of the initial document load, and it
 * records nothing about what a visitor does next — which is why the property
 * showed sessions but zero conversions. Everything below is the missing half.
 *
 * Names are snake_case because GA4 folds event names case-insensitively but
 * reports them exactly as sent; keeping one convention means the funnel report
 * never splits `whatsapp_click` and `WhatsApp_Click` into two rows.
 */

export const ANALYTICS_EVENTS = {
  /**
   * Fired by `PageViewTracker` on client-side route changes. The initial load is
   * already counted by `gtag('config')`, so the tracker skips its first render —
   * otherwise every visit would be counted twice.
   */
  pageView: "page_view",

  /** A WhatsApp conversation was opened, from any surface. */
  whatsappClick: "whatsapp_click",

  /** A `tel:` link was tapped. Nearest thing to a phone call we can observe. */
  phoneClick: "phone_click",

  /** A `mailto:` link was opened. */
  emailClick: "email_click",

  /** The visitor began filling the enquiry form (first edit, not the view). */
  inquiryFormStart: "inquiry_form_start",

  /** The backend accepted the enquiry. Never fired for a rejected attempt. */
  inquiryFormSubmit: "inquiry_form_submit",

  /** An enquiry attempt failed — timeout, validation or upstream error. */
  inquiryFormError: "inquiry_form_error",

  /** An enquiry was started for a specific programme. */
  tourInquiryClick: "tour_inquiry_click",

  /** A generic "get in touch" action, not tied to one programme. */
  contactCtaClick: "contact_cta_click",
} as const;

export type AnalyticsEventName =
  (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];

export interface AnalyticsParams {
  /** Full URL at the moment of the action; overrides the tracker default. */
  page_location?: string;
  page_title?: string;
  /** Which affordance was used, e.g. `header_book_now`, `tour_sticky_bar`. */
  button_location?: string;
  link_url?: string;
  tour_name?: string;
  destination_name?: string;
  form_type?: string;
  travelers?: number;
  preferred_date?: string;
  trip_length?: string;
  /** Whether the backend confirmed it sent the confirmation email. */
  email_confirmation?: boolean;
  error_message?: string;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/**
 * A missing tag is the most common reason an event never reaches GA4: with no
 * `NEXT_PUBLIC_GA_ID`, the bootstrap never runs, `window.gtag` is undefined and
 * every call below returns silently — so the event list stays empty and looks
 * like a naming problem. Complain once, in development only, so the cause is
 * obvious without polluting a real visitor's console.
 */
let warnedMissingTag = false;

/**
 * Sends one GA4 event.
 *
 * A no-op when the tag is not on the page (local dev without
 * `NEXT_PUBLIC_GA_ID`, or a blocked script), and safe to call from a click
 * handler because it never throws and never prevents the default action — a
 * measured link must still navigate.
 */
export function trackEvent(
  name: AnalyticsEventName,
  params: AnalyticsParams = {},
): void {
  if (typeof window === "undefined") {
    return;
  }

  const gtag = window.gtag;

  if (typeof gtag !== "function") {
    if (process.env.NODE_ENV !== "production" && !warnedMissingTag) {
      warnedMissingTag = true;
      console.warn(
        `[analytics] "${name}" was dropped: no gtag on the page. Set NEXT_PUBLIC_GA_ID to load GA4.`,
      );
    }

    return;
  }

  const clean: Record<string, string | number | boolean> = {};

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      clean[key] = value;
    }
  }

  gtag("event", name, {
    page_location: window.location.href,
    page_title: document.title,
    ...clean,
  });
}
