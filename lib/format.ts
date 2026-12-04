import type { PricingTier, Tour } from "@/types/tour";

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
};

/**
 * Formats an amount cleanly. Uses symbol for USD/EUR/GBP and currency code for
 * others (e.g. TZS 1,500,000).
 */
export function formatAmount(currency: string, value: string | number): string {
  const amount = Number(value);
  const code = (currency || "USD").toUpperCase();

  if (!Number.isFinite(amount)) return `${code} ${value}`;

  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount);

  const symbol = CURRENCY_SYMBOLS[code];
  return symbol ? `${symbol}${formatted}` : `${code} ${formatted}`;
}

/**
 * Formats a min-max range (e.g. "$650–$1,050") or single value if only one is set.
 */
export function formatPriceRange(
  currency: string,
  minValue: number | string | null | undefined,
  maxValue?: number | string | null | undefined
): string {
  const hasMin =
    minValue !== null &&
    minValue !== undefined &&
    minValue !== "" &&
    Number.isFinite(Number(minValue));
  const hasMax =
    maxValue !== null &&
    maxValue !== undefined &&
    maxValue !== "" &&
    Number.isFinite(Number(maxValue));

  if (hasMin && hasMax && Number(maxValue) > Number(minValue)) {
    return `${formatAmount(currency, minValue!)}–${formatAmount(currency, maxValue!)}`;
  }
  if (hasMin) return formatAmount(currency, minValue!);
  if (hasMax) return formatAmount(currency, maxValue!);
  return "On request";
}

export interface ResolvedPricingTier {
  tier: string;
  rangeLabel: string;
  minPrice: number | null;
  maxPrice: number | null;
  notes?: string;
}

/**
 * Resolves displayable pricing tiers from `tour.pricing_tiers` or the explicit
 * budget/mid-range/luxury columns. Returns an empty array if only legacy `price` exists.
 */
export function getTourPricingTiers(tour: Tour): ResolvedPricingTier[] {
  const currency = tour.currency || "USD";
  const rawTiers: PricingTier[] = [];

  if (Array.isArray(tour.pricing_tiers) && tour.pricing_tiers.length > 0) {
    rawTiers.push(...tour.pricing_tiers);
  } else {
    if (tour.budget_price_min != null || tour.budget_price_max != null) {
      rawTiers.push({
        tier: "Budget",
        min_price: tour.budget_price_min ?? null,
        max_price: tour.budget_price_max ?? null,
      });
    }
    if (tour.midrange_price_min != null || tour.midrange_price_max != null) {
      rawTiers.push({
        tier: "Mid-range",
        min_price: tour.midrange_price_min ?? null,
        max_price: tour.midrange_price_max ?? null,
      });
    }
    if (tour.luxury_price_min != null || tour.luxury_price_max != null) {
      rawTiers.push({
        tier: "Luxury",
        min_price: tour.luxury_price_min ?? null,
        max_price: tour.luxury_price_max ?? null,
      });
    }
  }

  return rawTiers
    .filter(
      (item) =>
        item.tier?.trim() &&
        (item.min_price !== null && item.min_price !== undefined && item.min_price !== "" ||
          item.max_price !== null && item.max_price !== undefined && item.max_price !== "")
    )
    .map((item) => {
      const minNum =
        item.min_price !== null && item.min_price !== undefined && item.min_price !== ""
          ? Number(item.min_price)
          : null;
      const maxNum =
        item.max_price !== null && item.max_price !== undefined && item.max_price !== ""
          ? Number(item.max_price)
          : null;

      return {
        tier: item.tier.trim(),
        rangeLabel: formatPriceRange(
          item.currency || currency,
          item.min_price,
          item.max_price
        ),
        minPrice: minNum !== null && Number.isFinite(minNum) ? minNum : null,
        maxPrice: maxNum !== null && Number.isFinite(maxNum) ? maxNum : null,
        notes: item.notes?.trim() || undefined,
      };
    });
}

export function formatAvailabilityStatus(status?: string): string {
  switch ((status || "").toLowerCase()) {
    case "limited":
      return "Limited availability";
    case "seasonal":
      return "Seasonal";
    case "on_request":
      return "On request";
    case "sold_out":
      return "Sold out";
    case "available":
    default:
      return "Available";
  }
}

export interface TourDuration {
  days: number;
  nights: number;
  label: string;
}

/**
 * The stored duration fields and the itinerary can disagree, so the longer of
 * the two wins: a tour with four itinerary days is not a one-day tour.
 */
export function tourDuration(
  tour: Pick<Tour, "duration_days" | "duration_nights" | "itinerary">
): TourDuration {
  const days = Math.max(tour.duration_days ?? 0, tour.itinerary?.length ?? 0);
  const nights =
    days > 0
      ? Math.max(tour.duration_nights ?? 0, days - 1)
      : (tour.duration_nights ?? 0);

  if (days > 0) {
    return {
      days,
      nights,
      label: `${days} ${days === 1 ? "day" : "days"}, ${nights} ${
        nights === 1 ? "night" : "nights"
      }`,
    };
  }

  if (nights > 0) {
    return {
      days,
      nights,
      label: `${nights} ${nights === 1 ? "night" : "nights"}`,
    };
  }

  return { days: 0, nights: 0, label: "Flexible duration" };
}
