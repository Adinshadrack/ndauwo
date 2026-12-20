import type { Metadata } from "next";

import { getBlogPosts } from "@/lib/api/blog";
import { getSiteSettings } from "@/lib/api/settings";
import { BlogPage } from "@/components/blog/blog-page";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return buildPageMetadata({
    locale,
    path: "/blog",
    title: "Tanzania Safari Guides & Travel Tips",
    description:
      "Practical Tanzania safari writing: when the migration crosses the Serengeti, which parks to pair, what to pack for the crater rim, and what a safari day actually looks like.",
    keywords: [
      "Tanzania safari guide",
      "best time for Serengeti safari",
      "Great Migration timing",
      "what to pack for safari",
    ],
  });
}

export default async function BlogRoute() {
  const [posts, settings] = await Promise.all([getBlogPosts(), getSiteSettings()]);

  return (
    <BlogPage
      posts={posts}
      heroImage={settings.hero_image_url}
      ctaImage={settings.hero_image_url}
      phone={settings.phone}
    />
  );
}
