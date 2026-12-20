import { ImageResponse } from "next/og";

import { BRAND_COLORS } from "@/lib/seo/site";
import { SITE_URL } from "@/lib/site-url";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;
export const OG_IMAGE_CONTENT_TYPE = "image/png";

const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "").replace(/\/$/, "");

type OgCardInput = {
  /** Gold overline above the headline, e.g. the safari category. */
  eyebrow: string;
  title: string;
  /** Short facts shown as pills under the headline (duration, price, region). */
  meta?: string[];
  /** CMS photograph used as the backdrop. Falls back to a brand gradient. */
  photoUrl?: string | null;
};

/**
 * Satori can only render images it can read, and a CMS 404 inside `ImageResponse`
 * would fail the whole card. Fetching the photo first lets a dead URL degrade to
 * the gradient instead of a 500.
 */
async function embedPhoto(url?: string | null): Promise<string | null> {
  if (!url) {
    return null;
  }

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5_000) });

    if (!response.ok) {
      return null;
    }

    const contentType = response.headers.get("content-type") ?? "";

    if (!contentType.startsWith("image/")) {
      return null;
    }

    const buffer = await response.arrayBuffer();

    // Anything larger than a few megabytes is a source image, not a card photo.
    if (buffer.byteLength > 8_000_000) {
      return null;
    }

    const mime = contentType.split(";")[0] || "image/jpeg";

    return `data:${mime};base64,${Buffer.from(buffer).toString("base64")}`;
  } catch {
    return null;
  }
}

function headlineSize(title: string): number {
  if (title.length > 82) {
    return 46;
  }
  if (title.length > 58) {
    return 54;
  }
  return 64;
}

/**
 * Builds the 1200×630 social card: the CMS photograph under a forest scrim, with
 * the headline and the facts a traveller checks before tapping through.
 */
export async function renderOgCard({
  eyebrow,
  title,
  meta = [],
  photoUrl,
}: OgCardInput): Promise<ImageResponse> {
  const photo = await embedPhoto(photoUrl);
  const metaItems = meta.filter(Boolean).slice(0, 3);

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "100%",
          height: "100%",
          backgroundColor: BRAND_COLORS.pine,
        }}
      >
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- Satori renders this to PNG; next/image cannot run inside ImageResponse.
          <img
            src={photo}
            alt=""
            width={OG_IMAGE_SIZE.width}
            height={OG_IMAGE_SIZE.height}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: OG_IMAGE_SIZE.width,
              height: OG_IMAGE_SIZE.height,
              objectFit: "cover",
            }}
          />
        ) : null}

        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: photo
              ? "linear-gradient(96deg, rgba(22,54,31,0.97) 0%, rgba(22,54,31,0.9) 44%, rgba(22,54,31,0.28) 100%)"
              : "linear-gradient(128deg, #16361f 0%, #1b291e 55%, #0b3d1f 100%)",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            padding: "54px 64px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  display: "flex",
                  width: 14,
                  height: 14,
                  backgroundColor: BRAND_COLORS.orange,
                }}
              />
              <div
                style={{
                  display: "flex",
                  fontSize: 25,
                  fontWeight: 700,
                  letterSpacing: 5,
                  color: BRAND_COLORS.ivory,
                }}
              >
                NDAUWO SAFARIS
              </div>
            </div>

            <div
              style={{
                display: "flex",
                fontSize: 19,
                letterSpacing: 4,
                color: BRAND_COLORS.sand,
              }}
            >
              ARUSHA, TANZANIA
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
              maxWidth: 900,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 21,
                fontWeight: 600,
                letterSpacing: 3,
                color: BRAND_COLORS.gold,
              }}
            >
              {eyebrow.toUpperCase()}
            </div>

            <div
              style={{
                display: "flex",
                fontSize: headlineSize(title),
                fontWeight: 700,
                lineHeight: 1.08,
                letterSpacing: -1.2,
                color: BRAND_COLORS.white,
              }}
            >
              {title}
            </div>

            {metaItems.length > 0 ? (
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                {metaItems.map((item) => (
                  <div
                    key={item}
                    style={{
                      display: "flex",
                      padding: "9px 18px",
                      borderRadius: 999,
                      border: "1px solid rgba(252,250,244,0.35)",
                      backgroundColor: "rgba(252,250,244,0.14)",
                      fontSize: 21,
                      color: BRAND_COLORS.ivory,
                    }}
                  >
                    {item}
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                width: 132,
                height: 5,
                backgroundColor: BRAND_COLORS.orange,
              }}
            />
            <div style={{ display: "flex", fontSize: 21, color: BRAND_COLORS.sand }}>
              {SITE_HOST}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...OG_IMAGE_SIZE },
  );
}
