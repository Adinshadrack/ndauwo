import type { ReactNode } from "react";
import {
  BedDouble,
  CalendarRange,
  Clock,
  Gauge,
  Hash,
  MapPin,
  Users,
} from "lucide-react";

import { formatAvailabilityStatus } from "@/lib/format";
import type { Tour } from "@/types/tour";

interface TourOverviewCardProps {
  tour: Tour;
  durationLabel: string;
}

function Fact({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-sand-muted text-forest-900">
        {icon}
      </span>
      <div>
        <p className="type-badge text-ink-soft">{label}</p>
        <p className="mt-1 text-[13px] font-bold text-ink">{value}</p>
      </div>
    </div>
  );
}

function groupSizeLabel(tour: Tour): string | null {
  const min = tour.min_group_size;
  const max = tour.max_group_size;
  if (min && max) return `${min}–${max} travelers`;
  if (min) return `Min ${min} ${min === 1 ? "traveler" : "travelers"}`;
  if (max) return `Up to ${max} ${max === 1 ? "traveler" : "travelers"}`;
  return null;
}

/** Overview copy plus package facts, accommodation options, and pricing notes. */
export function TourOverviewCard({ tour, durationLabel }: TourOverviewCardProps) {
  const paragraphs = (tour.description || "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const groupLabel = groupSizeLabel(tour);

  return (
    <section className="surface-card px-6 py-7 sm:px-[34px] sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="type-section-title">About this trip</h2>
        {tour.package_code && (
          <span className="count-chip gap-1">
            <Hash className="h-3 w-3" aria-hidden="true" />
            {tour.package_code}
          </span>
        )}
      </div>

      {paragraphs.length > 0 && (
        <div className="mt-4 flex max-w-[64ch] flex-col gap-3.5">
          {paragraphs.map((paragraph) => (
            <p
              key={paragraph.slice(0, 40)}
              className="text-[0.90625rem] leading-[1.8] text-ink-muted"
            >
              {paragraph}
            </p>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-x-7 gap-y-4 border-t border-ink/10 pt-5">
        <Fact
          icon={
            <MapPin className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
          }
          label="Destination"
          value={tour.destination?.name ?? "Tanzania"}
        />

        <Fact
          icon={
            <Clock className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
          }
          label="Duration"
          value={durationLabel}
        />

        {tour.difficulty?.trim() && (
          <Fact
            icon={
              <Gauge
                className="h-4 w-4"
                strokeWidth={1.9}
                aria-hidden="true"
              />
            }
            label="Difficulty"
            value={tour.difficulty}
          />
        )}

        {groupLabel && (
          <Fact
            icon={
              <Users
                className="h-4 w-4"
                strokeWidth={1.9}
                aria-hidden="true"
              />
            }
            label="Group size"
            value={groupLabel}
          />
        )}

        {tour.availability_status && (
          <Fact
            icon={
              <CalendarRange
                className="h-4 w-4"
                strokeWidth={1.9}
                aria-hidden="true"
              />
            }
            label="Availability"
            value={formatAvailabilityStatus(tour.availability_status)}
          />
        )}
      </div>

      {tour.accommodation_options && tour.accommodation_options.length > 0 && (
        <div className="mt-6 border-t border-ink/10 pt-5">
          <div className="flex items-center gap-2">
            <BedDouble
              className="h-4 w-4 text-forest-900"
              strokeWidth={1.9}
              aria-hidden="true"
            />
            <p className="type-badge text-ink-soft">Accommodation selection</p>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {tour.accommodation_options.map((option) => (
              <span key={option} className="count-chip">
                {option}
              </span>
            ))}
          </div>
        </div>
      )}

      {(tour.child_pricing_rules?.trim() ||
        tour.seasonal_adjustment?.trim() ||
        tour.price_validity?.trim()) && (
        <div className="mt-6 grid gap-4 border-t border-ink/10 pt-5 sm:grid-cols-2">
          {tour.child_pricing_rules?.trim() && (
            <div className="rounded-xl bg-stone-soft p-4">
              <p className="type-badge text-ink-soft">Child pricing rules</p>
              <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-ink-muted">
                {tour.child_pricing_rules}
              </p>
            </div>
          )}

          {tour.seasonal_adjustment?.trim() && (
            <div className="rounded-xl bg-stone-soft p-4">
              <p className="type-badge text-ink-soft">Seasonal adjustment</p>
              <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-ink-muted">
                {tour.seasonal_adjustment}
              </p>
            </div>
          )}

          {tour.price_validity?.trim() && (
            <div className="rounded-xl bg-stone-soft p-4 sm:col-span-2">
              <p className="type-badge text-ink-soft">Price validity</p>
              <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-ink-muted">
                {tour.price_validity}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
