import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

/**
 * Baseline security headers. No Content-Security-Policy here on purpose: the
 * site runs Google's translate widget and GA4 inline, and a wrong CSP silently
 * breaks both — that needs its own audit rather than a guess at build time.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), payment=(), geolocation=(self)",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  // One canonical URL per page: `/tours/` must not duplicate `/tours`.
  trailingSlash: false,
  compress: true,
  // Removes the free fingerprinting surface and the byte cost on every response.
  poweredByHeader: false,
  reactStrictMode: true,

  images: {
    // AVIF first, WebP second: both cut LCP weight versus the original JPEGs.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2_678_400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // Public media is not content-hashed, so it gets a week plus a
        // background refresh rather than a year-long immutable cache.
        source: "/:all*(svg|jpg|jpeg|png|webp|avif|mp4|woff|woff2)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
