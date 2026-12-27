import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogPostPage } from "@/components/blog/blog-post";
import { JsonLd } from "@/components/seo/json-ld";
import { getBlogPost, getBlogPosts } from "@/lib/api/blog";
import { getCategories } from "@/lib/api/categories";
import { getSiteSettings } from "@/lib/api/settings";
import { isApiNotFound } from "@/lib/api/client";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { blogPostingSchema, breadcrumbSchema } from "@/lib/seo/schema";

interface BlogDetailPageProps {
  params: Promise<{
    slug: string;
    locale: string;
  }>;
}

export async function generateStaticParams() {
  const posts = await getBlogPosts();

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: BlogDetailPageProps): Promise<Metadata> {
  const { slug, locale } = await params;

  try {
    const post = await getBlogPost(slug);
    if (!post.is_published) notFound();

    return buildPageMetadata({
      locale,
      path: `/blog/${post.slug}`,
      title: post.seo_title || post.title,
      description:
        post.seo_description ||
        post.excerpt ||
        `Read ${post.title} from Ndauwo Safaris.`,
      keywords: [
        post.category ? `${post.category} Tanzania` : "",
        "Tanzania safari guide",
        "Serengeti travel advice",
      ].filter(Boolean),
      openGraphType: "article",
      publishedTime: post.published_at || post.created_at,
      modifiedTime: post.updated_at,
    });
  } catch (error) {
    if (isApiNotFound(error)) notFound();
    throw error;
  }
}

export default async function BlogDetailPage({
  params,
}: BlogDetailPageProps) {
  const { slug, locale } = await params;

  let post;

  try {
    post = await getBlogPost(slug);
  } catch (error) {
    if (isApiNotFound(error)) notFound();
    throw error;
  }

  if (!post || !post.is_published) notFound();

  const [posts, settings, categories] = await Promise.all([
    getBlogPosts(),
    getSiteSettings(),
    getCategories().catch(() => []),
  ]);

  /* The story's category is free text; link it only when a category page exists. */
  const relatedCategory = post.category
    ? categories.find(
        (category) =>
          category.name.trim().toLowerCase() ===
          post.category.trim().toLowerCase(),
      )
    : undefined;

  /** Same category first, then the newest of the rest, so the band is never empty. */
  const others = posts.filter((item) => item.slug !== post.slug);
  const inCategory = others.filter(
    (item) => item.category && item.category === post.category
  );
  const relatedPosts = [
    ...inCategory,
    ...others.filter((item) => !inCategory.includes(item)),
  ].slice(0, 3);

  return (
    <>
      <JsonLd data={blogPostingSchema(post, locale)} />
      <JsonLd
        data={breadcrumbSchema(
          [
            { name: "Home", path: "/" },
            { name: "Safari journal", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ],
          locale,
        )}
      />
      <BlogPostPage
        post={post}
        relatedPosts={relatedPosts}
        relatedCategory={
          relatedCategory
            ? { name: relatedCategory.name, slug: relatedCategory.slug }
            : undefined
        }
        ctaImage={settings.hero_image_url}
        phone={settings.phone}
      />
    </>
  );
}
