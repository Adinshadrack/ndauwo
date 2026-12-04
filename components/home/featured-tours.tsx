"use client";

import { useMemo } from "react";
import { motion } from "motion/react";

import { CategoryCard } from "@/components/categories/category-card";
import { CtaLink } from "@/components/ui/cta";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Tour, TourCategory } from "@/types/api";

interface FeaturedToursProps {
  categories: TourCategory[];
  tours: Tour[];
}

export function FeaturedTours({ categories, tours }: FeaturedToursProps) {
  const displayCategories = useMemo(() => {
    if (categories.length > 0) {
      const featured = categories.filter((cat) => cat.is_featured);
      return (featured.length > 0 ? featured : categories).slice(0, 6);
    }

    // Graceful fallback if CMS categories have not been created yet:
    // group published tours by their category string.
    const grouped = new Map<
      string,
      {
        id: number;
        name: string;
        slug: string;
        short_description: string;
        featured_image: string;
        tour_count: number;
        href: string;
      }
    >();

    tours.forEach((tour, index) => {
      const name = tour.category?.trim();
      if (!name) return;
      const key = name.toLowerCase();
      const existing = grouped.get(key);
      if (existing) {
        existing.tour_count += 1;
        if (!existing.featured_image && tour.featured_image) {
          existing.featured_image = tour.featured_image;
        }
      } else {
        grouped.set(key, {
          id: index + 1,
          name,
          slug: encodeURIComponent(name.toLowerCase().replace(/\s+/g, "-")),
          short_description: tour.short_description || "",
          featured_image: tour.featured_image || "",
          tour_count: 1,
          href: `/tours?category=${encodeURIComponent(name)}`,
        });
      }
    });

    return Array.from(grouped.values()).slice(0, 6);
  }, [categories, tours]);

  if (!displayCategories.length) return null;

  const hasCmsCategories = categories.length > 0;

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
            eyebrow="Safari Collection"
            title="Journeys made for the wild"
            description="Choose a safari category to compare curated itineraries, duration options, accommodation styles, and budget tiers."
            className="mb-12"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {displayCategories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              href={"href" in category ? category.href : undefined}
            />
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4, ease: "easeOut" }}
          className="mt-10 flex flex-wrap justify-center gap-4 md:mt-14"
        >
          {hasCmsCategories && (
            <CtaLink href="/categories" size="lg" arrow={false}>
              Explore All Categories
            </CtaLink>
          )}
          <CtaLink
            href="/tours"
            variant={hasCmsCategories ? "dark" : "primary"}
            size="lg"
            arrow={false}
          >
            View All Safaris
          </CtaLink>
        </motion.div>
      </div>
    </section>
  );
}
