import { getCategory } from "@/lib/api/categories";
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderOgCard,
} from "@/lib/seo/og-image";

export const alt = "Ndauwo Safaris safari category";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  try {
    const category = await getCategory(slug);

    return await renderOgCard({
      eyebrow: "Safari category",
      title: category.name,
      meta: [
        category.tour_count > 0
          ? `${category.tour_count} ${category.tour_count === 1 ? "programme" : "programmes"}`
          : "",
      ],
      photoUrl: category.featured_image,
    });
  } catch {
    return renderOgCard({
      eyebrow: "Safari category",
      title: "Tanzania safari categories",
    });
  }
}
