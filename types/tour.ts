// types/tour.ts

export interface GalleryImageItem {
  url: string;
  caption?: string;
}

export interface TourDestination {
  id: number;
  name: string;
  slug: string;
}

export interface TourCategoryRef {
  id: number;
  name: string;
  slug: string;
}

export interface TourItineraryItem {
  day: number;
  title: string;
  description: string;
}

export interface PricingTier {
  tier: string;
  min_price: number | string | null;
  max_price: number | string | null;
  currency?: string;
  notes?: string;
}

export interface Tour {
  id: number;
  package_code?: string;
  name: string;
  slug: string;

  short_description: string;
  description: string;

  price: string | number;
  currency: string;

  duration_days: number | null;
  duration_nights: number | null;

  destination: TourDestination | null;
  tour_category?: TourCategoryRef | null;

  category: string;
  difficulty: string;

  highlights: string[];
  itinerary: TourItineraryItem[];
  included: string[];
  excluded: string[];
  price_note: string;

  pricing_tiers?: PricingTier[];
  budget_price_min?: number | string | null;
  budget_price_max?: number | string | null;
  midrange_price_min?: number | string | null;
  midrange_price_max?: number | string | null;
  luxury_price_min?: number | string | null;
  luxury_price_max?: number | string | null;

  min_group_size?: number | null;
  max_group_size?: number | null;
  child_pricing_rules?: string;
  seasonal_adjustment?: string;
  accommodation_options?: string[];
  price_validity?: string;
  availability_status?: string;

  featured_image: string;
  gallery_images?: GalleryImageItem[];

  is_featured: boolean;
  is_published: boolean;

  created_at?: string;
  updated_at?: string;

  is_hero_featured?: boolean;
  discount_tag?: string | null;
  original_price?: number | string | null;
  discount_percentage?: number | null;
}
