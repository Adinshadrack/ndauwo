import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CategoryDetail } from "@/components/categories/category-detail";
import { JsonLd } from "@/components/seo/json-ld";
import { getCategories, getCategory } from "@/lib/api/categories";
import { getSiteSettings } from "@/lib/api/settings";
import { getTours } from "@/lib/api/tours";
import { isApiNotFound } from "@/lib/api/client";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema } from "@/lib/seo/schema";

interface CategoryPageProps {
  params: Promise<{
    slug: string;
    locale: string;
  }>;
}

export async function generateStaticParams() {
  const categories = await getCategories();

  return categories.map((category) => ({
    slug: category.slug,
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug, locale } = await params;

  try {
    const category = await getCategory(slug);
    if (!category.is_published) notFound();
    const packageCount = category.tours?.length || category.tour_count || 0;

    return buildPageMetadata({
      locale,
      path: `/categories/${category.slug}`,
      /*
       * The root template appends " | Ndauwo Safaris"; the CMS title must not
       * repeat it, or the tab reads the brand twice. A title without the
       * category's own name would also lose the exact-match phrase.
       */
      title:
        category.seo_title?.trim().replace(/\s*\|\s*Ndauwo Safaris\s*$/i, "") ||
        `${category.name}: Safari Packages & Prices`,
      description:
        category.seo_description?.trim() ||
        category.short_description?.trim() ||
        `${packageCount > 0 ? `${packageCount} ` : ""}${
          /safari/i.test(category.name) ? category.name : `${category.name} safari`
        } packages in Tanzania, with the parks, day counts and per-person prices for each.`,
      keywords: [
        /safari/i.test(category.name)
          ? category.name
          : `${category.name} safari`,
        `${category.name} Tanzania`,
        "Tanzania safari packages",
        "safari prices Tanzania",
      ],
    });
  } catch (error) {
    if (isApiNotFound(error)) notFound();
    throw error;
  }
}

export default async function CategoryDetailPage({
  params,
}: CategoryPageProps) {
  const { slug, locale } = await params;

  let category;

  try {
    category = await getCategory(slug);
  } catch (error) {
    if (isApiNotFound(error)) notFound();
    throw error;
  }

  if (!category || !category.is_published) {
    notFound();
  }

  const [settings, allTours] = await Promise.all([
    getSiteSettings(),
    getTours(),
  ]);

  const tours =
    category.tours && category.tours.length > 0
      ? category.tours
      : allTours.filter(
          (tour) =>
            tour.tour_category?.id === category.id ||
            tour.tour_category?.slug === category.slug ||
            tour.category?.trim().toLowerCase() ===
              category.name.trim().toLowerCase()
        );

  return (
    <>
      <JsonLd
        data={breadcrumbSchema(
          [
            { name: "Home", path: "/" },
            { name: "Safari categories", path: "/categories" },
            { name: category.name, path: `/categories/${category.slug}` },
          ],
          locale,
        )}
      />
      <CategoryDetail
        category={category}
        tours={tours}
        ctaImage={settings.hero_image_url || undefined}
        phone={settings.phone || undefined}
      />
    </>
  );
}
