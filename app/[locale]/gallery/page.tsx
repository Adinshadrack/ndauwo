import type { Metadata } from "next";

import { getGallery } from "@/lib/api/gallery";
import { getSiteSettings } from "@/lib/api/settings";
import { GalleryPage } from "@/components/gallery/gallery-page";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return buildPageMetadata({
    locale,
    path: "/gallery",
    title: "Tanzania Safari Photo Gallery",
    description:
      "Photographs from our safaris across Tanzania: wildlife in the Serengeti, the Ngorongoro Crater rim, Tarangire elephants and the Kilimanjaro trails.",
    keywords: [
      "Tanzania safari photos",
      "Serengeti wildlife photos",
      "Tanzania safari gallery",
    ],
  });
}

export default async function GalleryRoute() {
  const [images, settings] = await Promise.all([getGallery(), getSiteSettings()]);

  return (
    <GalleryPage
      images={images}
      ctaImage={settings.hero_image_url}
      phone={settings.phone}
    />
  );
}
