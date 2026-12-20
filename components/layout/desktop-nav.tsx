"use client";

import Image from "next/image";
import { ChevronDown, Compass, MapPin, Star } from "lucide-react";
import type { Tour, TourCategory, Destination } from "@/types/api";
import { Link, usePathname } from "@/i18n/navigation";
interface DesktopNavProps {
  tours: Tour[];
  categories?: TourCategory[];
  destinations: Destination[];
}

export function DesktopNav({
  tours,
  categories = [],
  destinations,
}: DesktopNavProps) {
  const pathname = usePathname();
  const safariStyles =
    categories.length > 0
      ? categories.map((cat) => ({
          label: cat.name,
          href: `/categories/${cat.slug}`,
        }))
      : Array.from(
          new Set(tours.map((tour) => tour.category.trim()).filter(Boolean))
        ).map((name) => ({
          label: name,
          href: `/tours?category=${encodeURIComponent(name)}`,
        }));
  const regions = Array.from(
    new Set(destinations.map((destination) => destination.region.trim()).filter(Boolean))
  ).slice(0, 5);
  // Helper to format price
  const formatPrice = (price: string | number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 0,
    }).format(Number(price));
  };

  return (
    <nav aria-label="Primary" className="hidden items-center gap-8 xl:flex">
      {/* 1. HOME */}
      <div className="group relative flex h-full items-center">
        <Link
          href="/"
          className={`flex items-center gap-1 py-6 text-[14px] font-semibold transition-colors ${
            pathname === "/" ? "text-[#0B3D1F]" : "text-[#11110F] hover:text-[#0B3D1F]"
          }`}
        >
          <span>Home</span>
        </Link>
        {/* Active Line */}
        <span className={`absolute bottom-4 left-0 h-[2px] bg-[#F67A05] transition-all duration-300 ${pathname === "/" ? "w-full" : "w-0 group-hover:w-full"}`} />
      </div>

      {/* 2. DESTINATIONS (Mega Menu) */}
      <div className="group relative flex h-[72px] items-center">
        <Link
          href="/destinations"
          className={`flex items-center gap-1 text-[14px] font-semibold transition-colors ${
            pathname.startsWith("/destinations") ? "text-[#0B3D1F]" : "text-[#11110F] hover:text-[#0B3D1F]"
          }`}
        >
          <span>Destinations</span>
          <ChevronDown className="h-4 w-4 text-gray-400 group-hover:text-[#0B3D1F] transition-transform group-hover:rotate-180" />
        </Link>
        <span className={`absolute bottom-4 left-0 h-[2px] bg-[#F67A05] transition-all duration-300 ${pathname.startsWith("/destinations") ? "w-full" : "w-0 group-hover:w-full"}`} />

        {/* MEGA MENU DROPDOWN — anchored to the viewport, not the trigger:
            a 900px panel centred under the second nav item would run off the
            left edge at 1280. The padding bridges the hover gap. */}
        <div className="invisible fixed left-1/2 top-[114px] w-[min(900px,calc(100vw-2rem))] -translate-x-1/2 pt-2 opacity-0 transition-all duration-300 group-hover:visible group-hover:opacity-100">
          <div className="max-h-[calc(100dvh-130px)] overflow-y-auto bg-white shadow-2xl border border-gray-100 rounded-b-lg">
            <div className="grid grid-cols-4 gap-8 p-8">
              {/* Col 1 */}
              <div>
                <p className="mb-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">Tanzania Parks</p>
                <p className="mb-6 text-sm text-gray-600 leading-relaxed">
                  Northern Circuit classics, quieter southern parks, and the Zanzibar coast.
                </p>
                <Link href="/destinations" className="group/link flex items-center gap-2 text-sm font-bold text-[#11110F] hover:text-[#F67A05]">
                  BROWSE ALL DESTINATIONS
                  <span className="transition-transform group-hover/link:translate-x-1">→</span>
                </Link>
              </div>
              
              {/* Col 2 */}
              <div>
                <p className="mb-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">Regions</p>
                <ul className="space-y-3">
                  {regions.map(r => (
                    <li key={r}>
                      <Link href={`/destinations?region=${encodeURIComponent(r)}`} className="flex items-center gap-2 text-[13px] font-medium text-gray-700 hover:text-[#F67A05]">
                        <MapPin className="h-4 w-4 text-[#F67A05]" /> {r}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Col 3 */}
              <div>
                <p className="mb-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">Featured Parks</p>
                <ul className="space-y-3">
                  {destinations.slice(0, 5).map(d => (
                    <li key={d.id}>
                      <Link href={`/destinations/${d.slug}`} className="flex items-center gap-2 text-[13px] font-medium text-gray-700 hover:text-[#F67A05]">
                        <Star className="h-3.5 w-3.5 fill-[#F67A05] text-[#F67A05]" /> {d.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Col 4 (Featured Image) */}
              <div className="relative h-[280px] w-full overflow-hidden">
                {destinations[0] && (
                  <>
                    <Image src={destinations[0].image_url} alt={destinations[0].name} fill sizes="220px" className="object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    <div className="absolute bottom-0 left-0 p-5 text-white">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#F67A05]">Start Here</span>
                      <h5 className="mt-1 text-lg font-bold leading-tight">{destinations[0].name}</h5>
                      <p className="mt-1 text-xs text-white/70">Discover the Endless Plains</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. SAFARIS (Mega Menu) */}
      <div className="group relative flex h-[72px] items-center">
        <Link
          href="/tours"
          className={`flex items-center gap-1 text-[14px] font-semibold transition-colors ${
            pathname.startsWith("/tours") || pathname.startsWith("/categories")
              ? "text-[#0B3D1F]"
              : "text-[#11110F] hover:text-[#0B3D1F]"
          }`}
        >
          <span>Safaris</span>
          <ChevronDown className="h-4 w-4 text-gray-400 group-hover:text-[#0B3D1F] transition-transform group-hover:rotate-180" />
        </Link>
        <span
          className={`absolute bottom-4 left-0 h-[2px] bg-[#F67A05] transition-all duration-300 ${
            pathname.startsWith("/tours") || pathname.startsWith("/categories")
              ? "w-full"
              : "w-0 group-hover:w-full"
          }`}
        />

        {/* MEGA MENU DROPDOWN — same viewport anchoring as destinations. */}
        <div className="invisible fixed left-1/2 top-[114px] w-[min(1000px,calc(100vw-2rem))] -translate-x-1/2 pt-2 opacity-0 transition-all duration-300 group-hover:visible group-hover:opacity-100">
          <div className="max-h-[calc(100dvh-130px)] overflow-y-auto bg-white shadow-2xl border border-gray-100 rounded-b-lg">
            <div className="grid grid-cols-4 gap-8 p-8">
              {/* Col 1 */}
              <div>
                <p className="mb-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">Tanzania Safaris</p>
                <p className="mb-6 text-sm text-gray-600 leading-relaxed">
                  Private, tailor-made and small-group safaris across Tanzania&apos;s Northern Circuit.
                </p>
                <Link href="/tours" className="group/link flex items-center gap-2 text-sm font-bold text-[#11110F] hover:text-[#F67A05]">
                  BROWSE ALL SAFARIS
                  <span className="transition-transform group-hover/link:translate-x-1">→</span>
                </Link>
                {categories.length > 0 && (
                  <Link
                    href="/categories"
                    className="group/link mt-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F67A05] hover:text-[#C52A0E]"
                  >
                    SAFARI CATEGORIES
                    <span className="transition-transform group-hover/link:translate-x-1">→</span>
                  </Link>
                )}
              </div>
              
              {/* Col 2 */}
              <div>
                <p className="mb-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">Safari Categories</p>
                <ul className="space-y-2">
                  {safariStyles.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="flex items-center gap-2 text-[13px] font-medium text-gray-700 hover:text-[#F67A05]">
                        <Compass className="h-4 w-4 text-[#F67A05]" /> {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Col 3 */}
              <div>
                <p className="mb-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">Most Booked</p>
                <ul className="space-y-4">
                  {tours.slice(0, 4).map(t => (
                    <li key={t.id}>
                      <Link href={`/tours/${t.slug}`} className="group/tour block">
                        <div className="flex gap-2">
                           <Star className="mt-1 h-3.5 w-3.5 shrink-0 fill-[#F67A05] text-[#F67A05]" />
                           <div>
                              <span className="line-clamp-2 text-[13px] font-bold text-gray-800 group-hover/tour:text-[#F67A05]">{t.name}</span>
                              <span className="mt-1 block text-[11px] text-gray-500">{t.duration_days} Days / {t.duration_nights} Nights · From <span className="font-tour">{formatPrice(t.price, t.currency)}</span></span>
                           </div>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Col 4 (Featured Image) */}
              <div className="relative h-[300px] w-full overflow-hidden bg-gray-100">
                {tours[0] && (
                  <>
                    <Image src={tours[0].featured_image} alt={tours[0].name} fill sizes="220px" className="object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    <div className="absolute bottom-0 left-0 p-5 text-white">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#F67A05]">Featured Journey</span>
                      <h5 className="mt-1 text-lg font-bold leading-tight">{tours[0].name}</h5>
                      <p className="mt-1 text-xs text-white/70">{tours[0].duration_days} Days / {tours[0].duration_nights} Nights</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. GALLERY */}
      <div className="group relative flex h-full items-center">
        <Link href="/gallery" className={`flex items-center gap-1 py-6 text-[14px] font-semibold transition-colors ${pathname.startsWith("/gallery") ? "text-[#0B3D1F]" : "text-[#11110F] hover:text-[#0B3D1F]"}`}>
          <span>Gallery</span>
        </Link>
        <span className={`absolute bottom-4 left-0 h-[2px] bg-[#F67A05] transition-all duration-300 ${pathname.startsWith("/gallery") ? "w-full" : "w-0 group-hover:w-full"}`} />
      </div>

      {/* 5. BLOG */}
      <div className="group relative flex h-full items-center">
        <Link href="/blog" className={`flex items-center gap-1 py-6 text-[14px] font-semibold transition-colors ${pathname.startsWith("/blog") ? "text-[#0B3D1F]" : "text-[#11110F] hover:text-[#0B3D1F]"}`}>
          <span>Blog</span>
        </Link>
        <span className={`absolute bottom-4 left-0 h-[2px] bg-[#F67A05] transition-all duration-300 ${pathname.startsWith("/blog") ? "w-full" : "w-0 group-hover:w-full"}`} />
      </div>

      {/* 6. ABOUT US */}
      <div className="group relative flex h-full items-center">
        <Link href="/about" className={`flex items-center gap-1 py-6 text-[14px] font-semibold transition-colors ${pathname.startsWith("/about") ? "text-[#0B3D1F]" : "text-[#11110F] hover:text-[#0B3D1F]"}`}>
          <span>About us</span>
        </Link>
        <span className={`absolute bottom-4 left-0 h-[2px] bg-[#F67A05] transition-all duration-300 ${pathname.startsWith("/about") ? "w-full" : "w-0 group-hover:w-full"}`} />
      </div>

      {/* 7. HOW IT WORKS */}
      <div className="group relative flex h-full items-center">
        <Link href="/how-it-works" className={`flex items-center gap-1 py-6 text-[14px] font-semibold transition-colors ${pathname.startsWith("/how-it-works") ? "text-[#0B3D1F]" : "text-[#11110F] hover:text-[#0B3D1F]"}`}>
          <span>How it works</span>
        </Link>
        <span className={`absolute bottom-4 left-0 h-[2px] bg-[#F67A05] transition-all duration-300 ${pathname.startsWith("/how-it-works") ? "w-full" : "w-0 group-hover:w-full"}`} />
      </div>
    </nav>
  );
}