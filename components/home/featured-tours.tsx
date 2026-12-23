"use client";

import { useMemo } from "react";
import { motion } from "motion/react";
import { LayoutGrid, Map as MapIcon } from "lucide-react";

import { CategoryCard } from "@/components/categories/category-card";
import { TourCard } from "@/components/tours/tour-card";
import { CtaLink } from "@/components/ui/cta";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import type { Tour, TourCategory } from "@/types/api";

/** Three fits one row on desktop and stays scannable on a phone. */
const PROGRAMME_LIMIT = 3;

interface FeaturedToursProps {
  categories: TourCategory[];
  tours: Tour[];
}

interface CategoryLink {
  id: number;
  name: string;
  slug: string;
  count: number;
}

/**
 * The homepage used to show only category cards here, so a visitor who wanted
 * to know what a safari costs had to leave the page. Programmes now come first
 * — photograph, duration, price and an Enquire action — with the categories
 * demoted to a single row of entry points underneath.
 */
export function FeaturedTours({ categories, tours }: FeaturedToursProps) {
  const programmes = useMemo(() => {
    const published = tours.filter((tour) => tour.is_published);
    const featured = published.filter(
      (tour) => tour.is_featured || tour.is_hero_featured,
    );
    const pool = featured.length > 0 ? featured : published;
    const seen = new Set<number>();
    const unique: Tour[] = [];

    for (const tour of pool) {
      if (seen.has(tour.id)) continue;
      seen.add(tour.id);
      unique.push(tour);
      if (unique.length === PROGRAMME_LIMIT) break;
    }

    return unique;
  }, [tours]);

  const categoryLinks = useMemo<CategoryLink[]>(() => {
    if (categories.length > 0) {
      return categories
        .filter((category) => category.is_published !== false)
        .map((category) => ({
          id: category.id,
          name: category.name,
          slug: category.slug,
          count: category.tour_count,
        }));
    }

    // No CMS categories yet: group the published programmes by their category
    // string so the row still resolves to the filtered listing.
    const grouped = new Map<string, CategoryLink>();

    for (const tour of tours) {
      const name = tour.category?.trim();
      if (!name) continue;

      const key = name.toLowerCase();
      const existing = grouped.get(key);

      if (existing) {
        existing.count += 1;
      } else {
        grouped.set(key, {
          id: grouped.size + 1,
          name,
          slug: `?category=${encodeURIComponent(name)}`,
          count: 1,
        });
      }
    }

    return Array.from(grouped.values());
  }, [categories, tours]);

  const categoryHref = (category: CategoryLink) =>
    category.slug.startsWith("?")
      ? `/tours${category.slug}`
      : `/categories/${category.slug}`;

  if (programmes.length === 0 && categoryLinks.length === 0) return null;

  return (
    <section className="relative z-10 bg-sand-muted section-pad">
      <div className="container-page">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <SectionHeading
            eyebrow="Safari collection"
            title="Programmes, priced per person"
            description="Each safari below is a starting point. The figure is the indicative price per person; the quotation we send follows the dates and lodges you choose."
            className="mb-12"
          />
        </motion.div>

        {programmes.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {programmes.map((tour) => (
              <TourCard key={tour.id} tour={tour} showEnquire />
            ))}
          </motion.div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {categoryLinks.slice(0, 6).map((category) => (
              <CategoryCard
                key={category.id}
                category={{
                  id: category.id,
                  name: category.name,
                  slug: category.slug,
                  short_description: "",
                  featured_image: "",
                  tour_count: category.count,
                }}
                // A fallback group is a listing filter, not a CMS category page.
                href={categoryHref(category)}
              />
            ))}
          </div>
        )}

        {categoryLinks.length > 0 && (
          <div className="mt-12 border-t border-ink/10 pt-7">
            <p className="type-badge text-ink-soft">Browse by travel style</p>

            <ul className="mt-3.5 flex flex-wrap gap-2">
              {categoryLinks.map((category) => (
                <li key={category.id}>
                  <Link
                    href={categoryHref(category)}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/12 bg-white px-4 text-[12.5px] font-semibold text-ink transition-colors hover:border-forest-900 hover:bg-forest-900 hover:text-white"
                  >
                    {category.name}
                    <span className="text-[11px] font-bold tabular-nums opacity-60">
                      {category.count}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.25, ease: "easeOut" }}
          className="mt-9 flex flex-wrap gap-4"
        >
          <CtaLink
            href="/tours"
            size="lg"
            arrow={false}
            icon={
              <MapIcon
                className="h-[18px] w-[18px]"
                strokeWidth={1.7}
                aria-hidden="true"
              />
            }
          >
            View all safaris
          </CtaLink>

          {categoryLinks.length > 0 && (
            <CtaLink
              href="/categories"
              variant="dark"
              size="lg"
              arrow={false}
              icon={
                <LayoutGrid
                  className="h-[18px] w-[18px]"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              }
            >
              All categories
            </CtaLink>
          )}
        </motion.div>
      </div>
    </section>
  );
}
