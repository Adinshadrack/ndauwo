import { getDestination } from "@/lib/api/destinations";
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderOgCard,
} from "@/lib/seo/og-image";

export const alt = "Ndauwo Safaris destination guide";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  try {
    const destination = await getDestination(slug);

    return await renderOgCard({
      eyebrow: "Destination guide",
      title: destination.name,
      meta: [destination.region, "Tanzania"],
      photoUrl: destination.image_url,
    });
  } catch {
    return renderOgCard({
      eyebrow: "Destination guide",
      title: "Tanzania safari destinations",
    });
  }
}
