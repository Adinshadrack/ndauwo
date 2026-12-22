# Conversion measurement plan

What the site reports, what each number means, and the manual steps in GA4 and
Search Console that code cannot perform.

## Why the property showed zero conversions

The audit found one GA4 installation — a `gtag('config')` call in
`app/[locale]/layout.tsx` — and no custom events anywhere in the codebase. So:

- `form_start: 5` was **GA4 enhanced measurement**, not site code. It fires on
  the first interaction with any form, including the footer newsletter.
- `form_submit` could never fire for the enquiry form: GA4's automatic
  submission event depends on the page unloading, and the enquiry is sent with
  `fetch` and stays on the same page.
- Page views only counted the first document load. In an App Router site every
  later navigation is a client transition, which is why 450 page views sit
  against 123 sessions.

**Conclusion:** the property showed no conversions because nothing was being
measured, not because no enquiries arrived. Do not treat the historical zero as
a business fact.

## Events now emitted

Every event carries `page_location` and `page_title`, plus these parameters
where they apply: `button_location`, `link_url`, `tour_name`,
`destination_name`, `form_type`, `travelers`, `preferred_date`, `trip_length`,
`email_confirmation`, `error_message`.

| Event | Fires when | Key parameters |
|---|---|---|
| `page_view` | Each client-side route change (the initial load is counted once by `gtag('config')`) | `page_location`, `page_title` |
| `whatsapp_click` | Any `wa.me` chat link is activated | `button_location`, `link_url`, `tour_name` |
| `phone_click` | A `tel:` link is activated | `button_location`, `link_url` |
| `email_click` | A `mailto:` link is activated | `button_location`, `link_url` |
| `tour_inquiry_click` | An enquiry starts for a named programme | `tour_name`, `button_location` |
| `contact_cta_click` | A generic get-in-touch action | `button_location` |
| `inquiry_form_start` | First edit in the enquiry form (once per visit) | `form_type`, `tour_name` |
| `inquiry_form_submit` | **Only after the API returns 2xx** | `form_type`, `tour_name`, `travelers`, `trip_length`, `email_confirmation` |
| `inquiry_form_error` | A submission fails (validation, timeout, upstream) | `error_message` |

`button_location` values in use: `header_topbar_phone`, `header_topbar_email`,
`header_book_now`, `header_mobile_enquire`, `mobile_menu_book_now`,
`mobile_menu_phone`, `hero_primary`, `hero_secondary`, `home_closing_band`,
`cta_band`, `cta_band_secondary`, `cta_band_phone`, `floating_whatsapp`,
`tour_card`, `tour_price_bar`, `tour_plan_card`, `tour_plan_card_whatsapp`,
`tour_sticky_bar`, `tour_sticky_whatsapp`, `tour_closing_band`,
`inquiry_form`.

A failed enquiry is never reported as a lead. `inquiry_form_submit` is only
called after `postInquiry` resolves, which only happens on a 2xx from
`/api/inquiries`, which only happens after the backend accepted the record.

## Mark these as key events in GA4

Code cannot create key events; this must be done in the property.

1. GA4 → **Admin → Events**
2. Wait for the events to appear (they show as "recently collected events" once
   the deployed site has received traffic). If an event is not listed yet, create
   it with **Create event** using the same name.
3. Toggle **Mark as key event** for:
   - `inquiry_form_submit` — the primary conversion
   - `whatsapp_click` — the highest-volume contact channel for the region
   - `tour_inquiry_click` — mid-funnel intent
   - `contact_cta_click` — top-funnel intent
4. Do **not** mark `inquiry_form_start`, `inquiry_form_error`, `page_view`,
   `phone_click` or `email_click` as key events. They belong in the funnel, not
   in the conversion count.

### Retire the automatic form events

GA4 enhanced measurement fires `form_start` and `form_submit` on its own, which
double-counts against `inquiry_form_start` and adds noise.

- Admin → **Data streams** → the web stream → **Enhanced measurement** (gear)
- Turn **Form interactions** off, or at minimum stop using its numbers.

Leave **Page changes based on browser history events** on; it is what makes
client-side navigation visible to the automatic page_view, and
`PageViewTracker` covers the same ground with explicit parameters.

## Reading the funnel

Build one exploration (Explore → Funnel exploration) in this order:

```
page_view → contact_cta_click or tour_inquiry_click → inquiry_form_start → inquiry_form_submit
```

Segments worth keeping permanently:

| Segment | Definition | Question it answers |
|---|---|---|
| Visitors | all users | volume |
| Engaged | engagement_time > 10s, or a key event | quality of traffic |
| Tour interest | `tour_inquiry_click` | are programmes being selected |
| Contact intent | `contact_cta_click` + `whatsapp_click` + `phone_click` | how many ready to talk |
| Enquiry started | `inquiry_form_start` without `inquiry_form_submit` | where the form loses people |
| Enquiry sent | `inquiry_form_submit` | qualified leads |

Two ratios matter most: `inquiry_form_start → inquiry_form_submit` (is the form
finishing) and `whatsapp_click / inquiry_form_submit` (which channel the market
actually prefers).

`inquiry_form_error` should be watched monthly. A rising count with a flat
submit count means the API is failing, not that demand dropped.

## Manual steps outside this repository

**GA4**
- Mark the key events above.
- Set the property timezone to `Africa/Dar_es_Salaam` and currency to `USD`, so
  reporting lines up with how the business works.
- Set data retention to 14 months (the maximum on the free tier) before any more
  history is lost.
- Connect **Search Console** to GA4 (Admin → Product links) so queries, landing
  pages and conversions sit in one place.

**Search Console**
- Submit `https://ndauwosafaris.co.tz/sitemap.xml` under Sitemaps.
- Request indexing for the homepage, `/tours`, `/categories` and the three
  programmes that already received sessions.
- Check Page indexing for `/fr`, `/es` and `/sw`: those locale routes render
  English and canonicalise to the English URLs until translated copy exists
  (`TRANSLATED_LOCALES` in `lib/seo/metadata.ts`). That is intentional — do not
  add hreflang for them until the copy is genuinely localised.

**Campaign tagging**
Any paid or email link should carry `utm_source`, `utm_medium` and
`utm_campaign`, otherwise it lands in Direct — which is already 64 of the 121
sessions and hides where traffic really came from.

## Known gaps

- The enquiry form has no spam protection (no honeypot, no captcha, no rate
  limit on `/api/inquiries`). If `inquiry_form_submit` starts rising with junk
  records, add a honeypot field and a server-side rate limit before adding a
  captcha, which costs conversions.
- The form does not record which step a visitor abandoned on. If
  `inquiry_form_start` keeps exceeding `inquiry_form_submit`, add an
  `inquiry_form_abandon` event with the step index as the next step.
- Phone calls themselves are unobservable; `phone_click` is the nearest proxy.

## If an event never appears in the Events list

GA4 only lists an event **after it has been collected**, and collection can take
up to 24 hours. With roughly one enquiry a month, `inquiry_form_submit` may not
appear for weeks — so there is nothing to toggle as a key event, even though the
code is correct.

Diagnose in this order before reaching for a workaround.

**1. Is the tag on the page at all?** This is the usual culprit.
`NEXT_PUBLIC_GA_ID` is inlined at build time, so a value added to the hosting
environment does nothing until the next deployment. With it unset, the bootstrap
never runs and every event is dropped silently.

- Open the deployed site, view source, search for `googletagmanager`.
- Or run one action (click WhatsApp) and check **Realtime** — an event should
  appear within about 30 seconds.
- In `next dev`, a missing tag now logs one warning:
  `[analytics] "…" was dropped: no gtag on the page`.

**2. Is it the wrong property or a blocked script?** Confirm the measurement ID
in the page matches the property you are looking at, and test in a clean browser
profile — ad blockers and consent tools drop GA4 for a meaningful slice of
visitors, and nothing in the code can detect that.

**3. Are the parameters arriving?** Admin → **DebugView** (or add
`?debug_mode=true` to the URL) shows the event with its `button_location`,
`tour_name` and `link_url`. If the event is there with parameters, the code is
fine and the only problem is the report.

### Workarounds, in order of preference

**a. Pre-register the name.** Admin → **Events** → **Create event**. Name it
exactly `inquiry_form_submit` and give it a condition that cannot match (for
example `event_name` equals `whatsapp_click` **and** `link_url` contains
`__never__`). The name becomes registered, so it can be marked as a key event
before the first real submission, and the real event merges into it when it
arrives. Verify in the following days that the key-event count matches actual
enquiries.

**b. Mark a higher-volume proxy in the meantime.** `inquiry_form_start` fires
on the first keystroke and `whatsapp_click` fires on any chat link, so both
populate within days. Marking one buys a conversion signal today, at the cost of
over-counting: an abandoned start is not a lead. If you do this, annotate the
property notes and remove the proxy once `inquiry_form_submit` is live.

**c. Treat the database as the record of truth.** Every enquiry is stored by the
backend regardless of what GA4 received, so the enquiry count in the admin inbox
is authoritative. GA4's job is attribution — which channel, page and programme
produced it — not existence. Reconcile the two monthly; a persistent gap means
the tag is being blocked, not that the form is broken.

### One caveat about marking late

Key events are not retroactive: conversions are counted from the moment you mark
the event, and earlier hits do not backfill into the conversion columns. Mark
the events as soon as the property shows them. Historical funnels remain
readable in **Explore**, which counts raw events rather than key events.
