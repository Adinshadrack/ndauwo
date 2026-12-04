import type { GalleryImageItem, Tour } from "@/types/tour";

export type {
  GalleryImageItem,
  PricingTier,
  Tour,
  TourCategoryRef,
  TourDestination,
  TourItineraryItem,
} from "@/types/tour";

export interface TourCategory {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  introduction: string;
  featured_image: string;
  gallery_images?: GalleryImageItem[];
  potential_inclusions?: string[];
  potential_exclusions?: string[];
  seo_title: string;
  seo_description: string;
  order: number;
  is_featured: boolean;
  is_published: boolean;
  tour_count: number;
  tours?: Tour[];
  created_at?: string;
  updated_at?: string;
}

export interface Destination {
  id: number;

  name: string;
  slug: string;

  description: string;
  image_url: string;
  gallery_images?: GalleryImageItem[];

  region: string;

  is_published: boolean;
}

export interface BlogPost {
  id: number;

  title: string;
  slug: string;

  /** Plain-text body; still returned for search and older posts. */
  content: string;

  /** Sanitised rich text, ready to render. Falls back to `content`. */
  content_html?: string;

  excerpt: string;

  featured_image: string;

  category: string;
  author: string;

  seo_title: string;
  seo_description: string;

  is_published: boolean;

  published_at?: string;
  created_at?: string;
  updated_at?: string;

  /** Server-computed time to read, from the same body it returns. */
  reading_minutes?: number;
}

export interface Testimonial {
  id: number;
  name: string;
  content: string;
  rating: number;
  platform: 'tripadvisor' | 'google' | 'safaribookings' | 'direct';
  review_url?: string | null;
  reviewer_title?: string | null;
  avatar_url?: string | null;
  review_date?: string | null;
  is_published?: boolean;
  created_at?: string;
}

export interface FAQ {
  id: number;

  question: string;
  answer: string;

  is_published?: boolean;
  order: number;
}

export interface InquiryPayload {
  tenant: string;
  name: string;
  email?: string;
  phone?: string;
  tour_id?: number | null;
  travelers?: number | null;
  preferred_date?: string | null;
  experience?: string;
  message: string;
}

export interface GalleryImage {
  id: number;
  title: string;
  image_url: string;
  alt_text: string;
  is_published?: boolean;
  order: number;
  created_at?: string;
}


export interface SiteSettings {
  tagline: string;
  about: string;
  phone: string;
  email: string;
  whatsapp: string;
  address: string;
  google_maps_url: string;
  facebook_url: string;
  instagram_url: string;
  website_url: string;
  logo_url: string;
  hero_image_url: string;
}