import type { Metadata } from "next";

import { CategoryCard } from "@/components/categories/category-card";
import { Reveal } from "@/components/motion/reveal";
import { ImageCta } from "@/components/ui/image-cta";
import { PhotoHero } from "@/components/ui/photo-hero";
import { getCategories } from "@/lib/api/categories";
import { getSiteSettings } from "@/lib/api/settings";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return buildPageMetadata({
    locale,
    path: "/categories",
    // The root template appends the brand, so it is not repeated here.
    title: "Tanzania Safari Types by Style & Budget",
    description:
      "Tanzania safaris grouped by travel style: budget camping, mid-range lodge and luxury, from three-day park trips to two-week northern-circuit itineraries.",
    keywords: [
      "types of Tanzania safari",
      "budget safari Tanzania",
      "luxury safari Tanzania",
      "mid-range safari Tanzania",
    ],
  });
}

export default async function CategoriesPage() {
  const [categories, settings] = await Promise.all([
    getCategories(),
    getSiteSettings(),
  ]);

  return (
    <main className="bg-canvas">
      <PhotoHero
        align="center"
        eyebrow="Safari Collection"
        title="Safari Categories"
        description="Explore Tanzania by travel style — compare durations, accommodation levels, and tiered pricing ranges."
        backdropImage={
          categories[0]?.featured_image || settings.hero_image_url || undefined
        }
        meta={[
          `${categories.length} ${categories.length === 1 ? "category" : "categories"}`,
          "Budget · Mid-range · Luxury",
        ]}
      />

      <section className="bg-canvas py-14 lg:py-20">
        <div className="container-page">
          {categories.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category, index) => (
                <Reveal
                  key={category.id}
                  className="h-full"
                  delay={Math.min(index, 6) * 0.06}
                >
                  <CategoryCard category={category} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="surface-card px-6 py-14 text-center">
              <h2 className="type-section-title">Categories coming soon</h2>
              <p className="mx-auto mt-3 max-w-md text-[0.84375rem] leading-relaxed text-ink-muted">
                Browse our full list of Tanzania safari packages while we
                publish category guides.
              </p>
            </div>
          )}
        </div>
      </section>

      <ImageCta
        imageUrl={settings.hero_image_url || undefined}
        phone={settings.phone || undefined}
      />
    </main>
  );
}
