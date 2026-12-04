import { apiFetch, publicEndpoint } from "@/lib/api/client";
import type { TourCategory } from "@/types/api";

export async function getCategories(): Promise<TourCategory[]> {
  try {
    return await apiFetch<TourCategory[]>(publicEndpoint("categories"), {
      next: {
        revalidate: 300,
        tags: ["categories"],
      },
    });
  } catch {
    return [];
  }
}

export async function getCategory(slug: string): Promise<TourCategory> {
  return apiFetch<TourCategory>(
    publicEndpoint("categories", `/${encodeURIComponent(slug)}`),
    {
      next: {
        revalidate: 300,
        tags: [`category-${slug}`],
      },
    }
  );
}
