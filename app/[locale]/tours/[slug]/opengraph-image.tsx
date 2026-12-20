import { getTour } from "@/lib/api/tours";
import { formatAmount, tourDuration } from "@/lib/format";
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderOgCard,
} from "@/lib/seo/og-image";

export const alt = "Ndauwo Safaris safari programme";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  try {
    const tour = await getTour(slug);
    const price =
      tour.price && Number(tour.price) > 0
        ? formatAmount(tour.currency, tour.price)
        : "";

    return await renderOgCard({
      eyebrow: tour.category || "Safari programme",
      title: tour.name,
      meta: [
        tourDuration(tour).label,
        price,
        tour.destination?.name ?? "",
      ],
      photoUrl: tour.featured_image,
    });
  } catch {
    return renderOgCard({
      eyebrow: "Safari programme",
      title: "Tanzania safari programme",
    });
  }
}
