import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CategoryDetail } from "@/components/categories/category-detail";
import { getCategories, getCategory } from "@/lib/api/categories";
import { getSiteSettings } from "@/lib/api/settings";
import { getTours } from "@/lib/api/tours";

interface CategoryPageProps {
  params: Promise<{
    slug: string;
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
  const { slug } = await params;

  try {
    const category = await getCategory(slug);
    const title = category.seo_title?.trim() || `${category.name} | Ndauwo Safaris`;
    const description =
      category.seo_description?.trim() ||
      category.short_description?.trim() ||
      category.introduction?.trim() ||
      `Explore ${category.name} packages in Tanzania with Ndauwo Safaris.`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: "website",
        images: category.featured_image
          ? [
              {
                url: category.featured_image,
                width: 1200,
                height: 630,
                alt: category.name,
              },
            ]
          : undefined,
      },
      alternates: {
        canonical: `/categories/${category.slug}`,
      },
    };
  } catch {
    return {
      title: "Safari Category | Ndauwo Safaris",
    };
  }
}

export default async function CategoryDetailPage({
  params,
}: CategoryPageProps) {
  const { slug } = await params;

  let category;

  try {
    category = await getCategory(slug);
  } catch {
    notFound();
  }

  if (!category) {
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
    <CategoryDetail
      category={category}
      tours={tours}
      ctaImage={settings.hero_image_url || undefined}
      phone={settings.phone || undefined}
    />
  );
}
