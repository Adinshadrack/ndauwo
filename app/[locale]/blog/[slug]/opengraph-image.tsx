import { getBlogPost } from "@/lib/api/blog";
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderOgCard,
} from "@/lib/seo/og-image";

export const alt = "Ndauwo Safaris journal article";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  try {
    const post = await getBlogPost(slug);

    return await renderOgCard({
      eyebrow: post.category || "Safari journal",
      title: post.title,
      meta: [
        post.reading_minutes
          ? `${post.reading_minutes} min read`
          : "",
        "Ndauwo journal",
      ],
      photoUrl: post.featured_image,
    });
  } catch {
    return renderOgCard({
      eyebrow: "Safari journal",
      title: "Stories from the Tanzanian bush",
    });
  }
}
