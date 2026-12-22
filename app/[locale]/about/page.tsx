import type { Metadata } from "next";

import { getGallery } from "@/lib/api/gallery";
import { getSiteSettings } from "@/lib/api/settings";
import { getTestimonials } from "@/lib/api/testimonials";
import { AboutPage } from "@/components/about/about-page";
import { buildPageMetadata } from "@/lib/seo/metadata";


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return buildPageMetadata({
    locale,
    path: "/about",
    title: "About Us: An Arusha Safari Operator",
    description:
      "Ndauwo Safaris is a safari operator based in Arusha, Tanzania. Meet the planners and guides who build and drive the itineraries, and how we work with travellers.",
    keywords: [
      "Arusha safari operator",
      "Tanzania safari company",
      "local safari guide Arusha",
    ],
  });
}

export default async function AboutRoute() {
  const [settings, testimonials, gallery] = await Promise.all([
    getSiteSettings(),
    getTestimonials(),
    getGallery().catch(() => []),
  ]);

  return (
    <AboutPage
      settings={settings}
      testimonials={testimonials}
      gallery={gallery}
    />
  );
}
