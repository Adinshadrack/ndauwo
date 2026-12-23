import { apiFetch, publicEndpoint } from "@/lib/api/client";
import type { BlogPost } from "@/types/api";

export async function getBlogPosts(): Promise<BlogPost[]> {
  return apiFetch<BlogPost[]>(
    publicEndpoint("blog"),
    {
      next: {
        revalidate: 300,
        tags: ["blog"],
      },
    }
  );
}

export async function getBlogPost(slug: string): Promise<BlogPost> {
  /*
   * Deliberately uncached, for the same reason `app/sitemap.ts` bypasses the
   * cache: a page-level `revalidate` regenerates the route, but the data-cache
   * entry underneath it keeps its own five minutes. Editing a post in the CMS
   * therefore produced a page that rebuilt itself around the previous body —
   * the route was fresh and the article was not, and it stayed that way for
   * another cycle. Uncached, `revalidate` still bounds how often the document
   * is rebuilt, so a crawler cannot turn each request into an API call.
   */
  return apiFetch<BlogPost>(
    publicEndpoint("blog", `/${encodeURIComponent(slug)}`),
    { cache: "no-store" }
  );
}