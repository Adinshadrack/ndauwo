import Image from "next/image";
import { ArrowRight } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { Pill } from "@/components/ui/pill";
import { cn } from "@/lib/utils";
import type { TourCategory } from "@/types/api";

interface CategoryCardProps {
  category: Pick<
    TourCategory,
    "id" | "name" | "slug" | "short_description" | "featured_image" | "tour_count"
  >;
  href?: string;
  className?: string;
}

export function CategoryCard({
  category,
  href,
  className,
}: CategoryCardProps) {
  const targetHref = href ?? `/categories/${category.slug}`;

  return (
    <Link
      href={targetHref}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[20px] border border-ink/8 bg-white",
        "shadow-card transition-transform duration-300 hover:-translate-y-1",
        className
      )}
    >
      <div className="relative aspect-[3/2] shrink-0 overflow-hidden bg-sand">
        {category.featured_image ? (
          <Image
            src={category.featured_image}
            alt={category.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div aria-hidden="true" className="absolute inset-0 bg-forest/40" />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent"
        />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <Pill tone="glass">
            {category.tour_count}{" "}
            {category.tour_count === 1 ? "safari" : "safaris"}
          </Pill>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <p className="type-badge text-ember">Safari Category</p>

        <h3 className="mt-2 line-clamp-2 text-[1.2rem] font-extrabold leading-[1.25] tracking-[-0.025em] text-ink">
          {category.name}
        </h3>

        {category.short_description?.trim() && (
          <p className="mt-2 line-clamp-2 text-[0.8125rem] leading-[1.6] text-ink-muted">
            {category.short_description}
          </p>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-3 border-t border-ink/10 pt-4">
            <span className="text-[0.75rem] font-bold uppercase tracking-[0.12em] text-forest-900 transition-colors group-hover:text-ember">
              Explore Category
            </span>

            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-forest-900 text-white transition-colors duration-300 group-hover:bg-ember">
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
