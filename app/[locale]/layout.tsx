import type { Metadata } from "next";
import { MotionConfig } from "motion/react";
import { Caveat, Montagu_Slab, Montserrat } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { CtaTracking } from "@/components/analytics/cta-tracking";
import { PageViewTracker } from "@/components/analytics/page-view-tracker";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { FloatingWhatsApp } from "@/components/layout/floating-whatsapp";
import { ScrollToTop } from "@/components/layout/scroll-to-top";
import { SiteSchema } from "@/components/seo/site-schema";
import { isLocale, routing } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/api/settings";
import { getTestimonials } from "@/lib/api/testimonials";
import { getTours } from "@/lib/api/tours";
import { getCategories } from "@/lib/api/categories";
import { getDestinations } from "@/lib/api/destinations";
import { reviewSummary } from "@/lib/reviews";
import {
  buildAlternates,
  isSiteLocale,
  truncateForSerp,
} from "@/lib/seo/metadata";
import {
  SITE_DEFAULT_DESCRIPTION,
  SITE_DEFAULT_TITLE,
  SITE_KEYWORDS,
  SITE_NAME,
} from "@/lib/seo/site";
import { SITE_URL, SITE_URL_OBJECT } from "@/lib/site-url";

import "./globals.css";
import "flag-icons/css/flag-icons.min.css";

/**
 * Fonts are self-hosted and fingerprinted by the compiler, so the browser can
 * preload them and the first paint never waits on a third-party stylesheet.
 * The generated custom properties are consumed in `globals.css`.
 */
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-montserrat",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  variable: "--font-caveat",
});

const montaguSlab = Montagu_Slab({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-montagu-slab",
  // Only the tour headings use it, and never above the fold.
  preload: false,
});

const OG_LOCALES: Record<string, string> = {
  en: "en_GB",
  fr: "fr_FR",
  es: "es_ES",
  sw: "sw_KE",
};

/**
 * Prerendering the locale that actually gets traffic.
 *
 * Without params to generate, `/[locale]` had none, so every page rendered on
 * demand: each request ran the server component, awaited six CMS calls and
 * re-rendered the tree. Measured against production, warm requests still came
 * back `X-Vercel-Cache: MISS` at ~900ms TTFB — the page Ahrefs reported as
 * "slow page". With this, the English HTML is built once and served from the
 * edge, and `revalidate` refreshes it on the 300 second window the API reads use.
 *
 * Only the default locale is prerendered: `TRANSLATED_LOCALES` is empty, so the
 * other three render the same English page and canonicalise to `/`. Building all
 * four quadrupled build time (191 pages, several hitting the 60 second per-page
 * limit against a slow API) to produce duplicates. Add locales here when
 * `lib/seo/metadata.ts` starts listing them as translated.
 *
 * The tours listing stays dynamic on purpose — it reads `searchParams`, and
 * filters belong in the URL rather than in a cached page.
 */
export const revalidate = 300;

export function generateStaticParams() {
  return [{ locale: routing.defaultLocale }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const ogLocale = isSiteLocale(locale) ? OG_LOCALES[locale] : OG_LOCALES.en;
  const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
  // The constant is already under the limit; this is a guard for future edits.
  const defaultDescription = truncateForSerp(SITE_DEFAULT_DESCRIPTION);

  return {
    metadataBase: SITE_URL_OBJECT,
    applicationName: SITE_NAME,
    title: {
      default: SITE_DEFAULT_TITLE,
      template: `%s | ${SITE_NAME}`,
    },
    description: defaultDescription,
    keywords: SITE_KEYWORDS,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: "travel",
    alternates: buildAlternates({ locale, path: "/" }),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: SITE_DEFAULT_TITLE,
      description: defaultDescription,
      url: SITE_URL,
      locale: ogLocale,
      // The image comes from `app/[locale]/opengraph-image.tsx`, which Next wires
      // into og:image and twitter:image automatically.
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_DEFAULT_TITLE,
      description: defaultDescription,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    formatDetection: {
      telephone: true,
      address: true,
      email: true,
    },
    ...(googleVerification
      ? { verification: { google: googleVerification } }
      : {}),
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  /*
   * The header states the review score on every page, so the summary is built
   * here rather than per page. The testimonials request is the same URL and
   * revalidate window the pages use, so Next dedupes it into one fetch.
   */
  const [settings, tours, categories, destinations, testimonials] =
    await Promise.all([
      getSiteSettings(),
      getTours(),
      getCategories(),
      getDestinations(),
      getTestimonials().catch(() => []),
    ]);
  const review = reviewSummary(testimonials);
  const messages = await getMessages();
  const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html
      lang={locale}
      // `globals.css` sets `scroll-behavior: smooth`. Without this attribute
      // Next cannot tell the browser to suppress it during a route transition,
      // so a new page could animate into place from the previous scroll offset.
      data-scroll-behavior="smooth"
      className={`${montserrat.variable} ${caveat.variable} ${montaguSlab.variable}`}
    >
      <body className="font-body antialiased bg-[#FCFAF4]">
        <NextIntlClientProvider messages={messages} locale={locale}>
          {/* Every motion component honours the visitor's reduced-motion setting. */}
          <MotionConfig reducedMotion="user">
            <SiteSchema settings={settings} locale={locale} />
            <ScrollToTop />
            <Header
              settings={settings}
              tours={tours}
              categories={categories}
              destinations={destinations}
              review={review}
            />
            {/*
              Pages own the single <main> landmark; this wrapper only carries the
              fixed-header offset, so the document never exposes two `<main>`s.
            */}
            <div className="pt-[88px] sm:pt-[100px] lg:pt-[114px]">
              {children}
            </div>
            <Footer settings={settings} />
            <FloatingWhatsApp settings={settings} />
          </MotionConfig>
        </NextIntlClientProvider>
        <Analytics />
        {/* Both render nothing; they only report. Keeping them outside the
            motion provider means a route change cannot re-mount the listener. */}
        <PageViewTracker />
        <CtaTracking />
        {GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                window.gtag = gtag;
                gtag('js', new Date());
                gtag('config', '${GA_ID}');
              `}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
