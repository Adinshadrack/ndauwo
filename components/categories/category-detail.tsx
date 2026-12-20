"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Compass, Layers } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { PhotoGallery } from "@/components/media/photo-gallery";
import { Reveal } from "@/components/motion/reveal";
import { TourCard } from "@/components/tours/tour-card";
import { TourScope } from "@/components/tours/tour-scope";
import { CtaLink } from "@/components/ui/cta";
import { ImageCta } from "@/components/ui/image-cta";
import { PhotoHero } from "@/components/ui/photo-hero";
import { CountChip } from "@/components/ui/pill";
import { getTourPricingTiers, tourDuration } from "@/lib/format";
import type { Tour, TourCategory } from "@/types/api";

interface CategoryDetailProps {
  category: TourCategory;
  tours: Tour[];
  ctaImage?: string;
  phone?: string;
}

type DurationFilter = "all" | "1-3" | "4-6" | "7+";
type BudgetFilter = "all" | "budget" | "mid-range" | "luxury";

const selectClassName =
  "h-11 w-full appearance-none rounded-lg border border-ink/12 bg-white pl-4 pr-10 text-[0.8125rem] font-semibold text-ink outline-none transition-colors focus:border-ember sm:w-auto sm:min-w-[180px]";

function matchesDuration(tour: Tour, filter: DurationFilter): boolean {
  if (filter === "all") return true;
  const { days } = tourDuration(tour);
  if (!days) return false;
  if (filter === "1-3") return days >= 1 && days <= 3;
  if (filter === "4-6") return days >= 4 && days <= 6;
  return days >= 7;
}

function matchesBudget(tour: Tour, filter: BudgetFilter): boolean {
  if (filter === "all") return true;
  const tiers = getTourPricingTiers(tour);

  if (tiers.length > 0) {
    return tiers.some((item) => {
      const name = item.tier.toLowerCase();
      if (filter === "budget") {
        return name.includes("budget") || name.includes("economy");
      }
      if (filter === "mid-range") {
        return (
          name.includes("mid-range") ||
          name.includes("midrange") ||
          name.includes("mid range") ||
          name.includes("comfort")
        );
      }
      return (
        name.includes("luxury") ||
        name.includes("premium") ||
        name.includes("deluxe")
      );
    });
  }

  // Fallback for legacy single-price packages
  const price = Number(tour.price);
  if (!Number.isFinite(price) || price <= 0) return false;
  if (filter === "budget") return price <= 1050;
  if (filter === "mid-range") return price > 1050 && price <= 2000;
  return price > 2000;
}

export function CategoryDetail({
  category,
  tours,
  ctaImage,
  phone,
}: CategoryDetailProps) {
  const [durationFilter, setDurationFilter] = useState<DurationFilter>("all");
  const [budgetFilter, setBudgetFilter] = useState<BudgetFilter>("all");
  const [accommodationFilter, setAccommodationFilter] = useState("All");

  const accommodationOptions = useMemo(() => {
    const set = new Set<string>();
    tours.forEach((tour) => {
      (tour.accommodation_options ?? []).forEach((opt) => {
        if (opt?.trim()) set.add(opt.trim());
      });
    });
    return ["All", ...Array.from(set)];
  }, [tours]);

  const filteredTours = useMemo(() => {
    return tours.filter((tour) => {
      if (!matchesDuration(tour, durationFilter)) return false;
      if (!matchesBudget(tour, budgetFilter)) return false;
      if (
        accommodationFilter !== "All" &&
        !(tour.accommodation_options ?? []).some(
          (opt) =>
            opt.trim().toLowerCase() ===
            accommodationFilter.trim().toLowerCase()
        )
      ) {
        return false;
      }
      return true;
    });
  }, [tours, durationFilter, budgetFilter, accommodationFilter]);

  const hasFilters =
    durationFilter !== "all" ||
    budgetFilter !== "all" ||
    accommodationFilter !== "All";

  const clearFilters = () => {
    setDurationFilter("all");
    setBudgetFilter("all");
    setAccommodationFilter("All");
  };

  const enquiryHref = `/contact?experience=${encodeURIComponent(category.name)}`;

  const inclusions = category.potential_inclusions ?? [];
  const exclusions = category.potential_exclusions ?? [];

  return (
    <main className="bg-canvas">
      <PhotoHero
        align="center"
        title={category.name}
        description={category.short_description || undefined}
        backdropImage={category.featured_image || undefined}
        eyebrow="Safari Category"
        breadcrumb={
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-white/55"
          >
            <Link href="/tours" className="transition-colors hover:text-white">
              Safaris
            </Link>
            <ChevronRight
              className="h-3 w-3 text-white/35"
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <Link
              href="/categories"
              className="transition-colors hover:text-white"
            >
              Categories
            </Link>
            <ChevronRight
              className="h-3 w-3 text-white/35"
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span className="text-white/85" aria-current="page">
              {category.name}
            </span>
          </nav>
        }
        meta={[
          `${tours.length} ${tours.length === 1 ? "package" : "packages"}`,
          "Tailor-made in Tanzania",
          "Enquiry-only quotations",
        ]}
      />

      {/* Category Introduction + Overview Card with Enquiry Button */}
      <section className="py-14 lg:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
          <Reveal>
            <p className="type-eyebrow text-gold">Category Introduction</p>
            <h2 className="type-display mt-3 text-ink">
              About {category.name}
            </h2>
            <div className="type-body mt-5 max-w-[68ch] whitespace-pre-line text-ink/75">
              {category.introduction ||
                category.short_description ||
                `Explore our curated ${category.name} programmes, adaptable across budget, mid-range, and luxury accommodation tiers.`}
            </div>
          </Reveal>

          <Reveal
            as="aside"
            className="surface-card h-max p-6 lg:sticky lg:top-32"
            delay={0.1}
          >
            <p className="type-badge text-ink-soft">Category Overview</p>

            <dl className="mt-4 divide-y divide-ink/8 border-t border-ink/8">
              <div className="flex items-center justify-between gap-4 py-3 first:pt-3">
                <dt className="flex items-center gap-2 text-[0.75rem] font-semibold text-ink-soft">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  Available packages
                </dt>
                <dd className="text-[0.8125rem] font-bold text-ink">
                  {tours.length}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="flex items-center gap-2 text-[0.75rem] font-semibold text-ink-soft">
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  Pricing tiers
                </dt>
                <dd className="text-[0.8125rem] font-bold text-ink">
                  Budget · Mid-range · Luxury
                </dd>
              </div>
            </dl>

            <CtaLink
              href={enquiryHref}
              shape="pill"
              size="lg"
              className="mt-5 w-full"
            >
              Enquire about {category.name}
            </CtaLink>

            <p className="mt-3 text-center text-[0.6875rem] leading-relaxed text-ink-soft">
              Indicative planning ranges only. We prepare a supplier-backed
              quotation for your travel dates.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Category Image Carousel */}
      <PhotoGallery
        images={category.gallery_images}
        fallbackImage={category.featured_image || undefined}
        fallbackCaption={category.name}
        subject={category.name}
        title={`Inside ${category.name}`}
      />

      {/* Available Packages + Duration, Budget & Accommodation Filters */}
      <section className="border-t border-ink/10 bg-canvas py-14 lg:py-[72px]">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="type-eyebrow text-gold">Available Packages</p>
              <h2 className="type-display mt-3 text-ink">
                {/* Not every category name needs "Safaris" after it — "Wildlife
                    Safaris Safaris" was the result when it did. */}
                {/safari/i.test(category.name)
                  ? "Safari programmes"
                  : `${category.name} Safaris`}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <CountChip>
                {filteredTours.length}{" "}
                {filteredTours.length === 1 ? "package" : "packages"}
              </CountChip>

              <CtaLink href={enquiryHref} variant="dark" shape="pill" size="md">
                Enquire Now
              </CtaLink>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="mt-8 flex flex-wrap items-center gap-3 rounded-[20px] border border-ink/8 bg-white px-5 py-4 shadow-card">
            <span className="type-badge text-ink-soft">Filter</span>

            {/* Duration Filter */}
            <label className="relative w-full sm:w-auto">
              <span className="sr-only">Filter by duration</span>
              <select
                value={durationFilter}
                onChange={(event) =>
                  setDurationFilter(event.target.value as DurationFilter)
                }
                className={selectClassName}
              >
                <option value="all">All durations</option>
                <option value="1-3">1–3 Days</option>
                <option value="4-6">4–6 Days</option>
                <option value="7+">7+ Days</option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
                strokeWidth={1.6}
              />
            </label>

            {/* Budget Filter */}
            <label className="relative w-full sm:w-auto">
              <span className="sr-only">Filter by budget tier</span>
              <select
                value={budgetFilter}
                onChange={(event) =>
                  setBudgetFilter(event.target.value as BudgetFilter)
                }
                className={selectClassName}
              >
                <option value="all">All budget tiers</option>
                <option value="budget">Budget</option>
                <option value="mid-range">Mid-range</option>
                <option value="luxury">Luxury</option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
                strokeWidth={1.6}
              />
            </label>

            {/* Accommodation Filter */}
            <label className="relative w-full sm:w-auto">
              <span className="sr-only">Filter by accommodation</span>
              <select
                value={accommodationFilter}
                onChange={(event) => setAccommodationFilter(event.target.value)}
                className={selectClassName}
              >
                {accommodationOptions.map((option) => (
                  <option key={option} value={option}>
                    {option === "All" ? "All accommodations" : option}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
                strokeWidth={1.6}
              />
            </label>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="pill pill-outline h-10 px-4 text-[12px]"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Package Cards */}
          {filteredTours.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTours.map((tour, index) => (
                <Reveal
                  key={tour.id}
                  className="h-full"
                  delay={Math.min(index, 6) * 0.06}
                >
                  <TourCard tour={tour} variant="showcase" showEnquire />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="surface-card mt-8 px-6 py-14 text-center">
              <h3 className="type-section-title">No packages match</h3>
              <p className="mx-auto mt-3 max-w-md text-[0.84375rem] leading-relaxed text-ink-muted">
                No {category.name} packages match that combination of duration,
                budget, and accommodation filters. Send us an enquiry and our
                planners can tailor one for you.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="pill pill-outline h-11 px-5 text-[12.5px]"
                  >
                    Reset filters
                  </button>
                )}
                <CtaLink href={enquiryHref} shape="pill" size="md">
                  Enquire for custom package
                </CtaLink>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Potential Inclusions & Exclusions */}
      {(inclusions.length > 0 || exclusions.length > 0) && (
        <TourScope
          included={inclusions}
          excluded={exclusions}
          photo={category.featured_image || undefined}
          asidePhoto={ctaImage || undefined}
          title="Potential inclusions & exclusions"
          description="Typical items covered across packages in this category. Final inclusions are confirmed in your custom quotation."
        />
      )}

      <ImageCta
        imageUrl={ctaImage}
        phone={phone}
        title={`Plan a ${category.name} journey`}
        description="Tell us your preferred travel dates, group size, and accommodation style. We reply with availability and a tailored quotation."
        href={enquiryHref}
        ctaLabel="Enquire Now"
        secondary={{ label: "Browse all safaris", href: "/tours" }}
      />
    </main>
  );
}
