import { apiFetch, publicEndpoint } from "@/lib/api/client";
import type { SiteSettings } from "@/types/api";

/**
 * Neutral settings, used when the API cannot answer.
 *
 * Settings drive site-wide chrome — header, footer, WhatsApp, the contact page
 * and the enquiry form — so every page awaited them without a catch. One failed
 * request therefore turned the whole site into an error screen. Falling back to
 * empty values (each surface already has a sensible default) degrades a
 * settings outage into a cosmetic problem instead.
 */
const FALLBACK_SETTINGS: SiteSettings = {
  tagline: "",
  about: "",
  phone: "",
  email: "",
  whatsapp: "",
  address: "",
  google_maps_url: "",
  facebook_url: "",
  instagram_url: "",
  website_url: "",
  logo_url: "",
  hero_image_url: "",
};

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    return await apiFetch<SiteSettings>(
      publicEndpoint("settings"),
      {
        next: {
          revalidate: 300,
          tags: ["site-settings"],
        },
      }
    );
  } catch (error) {
    console.error("[settings] falling back to empty settings", error);

    return FALLBACK_SETTINGS;
  }
}