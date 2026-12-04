"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Expand } from "lucide-react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { GalleryImageItem } from "@/types/tour";

interface PhotoCarouselProps {
  images?: GalleryImageItem[];
  fallbackImage?: string;
  fallbackCaption?: string;
  eyebrow?: string;
  title?: string;
  tone?: "canvas" | "sand";
  className?: string;
}

export function PhotoCarousel({
  images,
  fallbackImage,
  fallbackCaption,
  eyebrow = "Gallery",
  title = "Through the lens",
  tone = "canvas",
  className,
}: PhotoCarouselProps) {
  const slides = useMemo<GalleryImageItem[]>(() => {
    const list: GalleryImageItem[] = [];
    const seen = new Set<string>();

    (images ?? []).forEach((item) => {
      const url = item?.url?.trim();
      if (!url || seen.has(url)) return;
      seen.add(url);
      list.push({ url, caption: item.caption?.trim() || undefined });
    });

    if (list.length === 0 && fallbackImage?.trim()) {
      list.push({
        url: fallbackImage.trim(),
        caption: fallbackCaption?.trim() || undefined,
      });
    }

    return list;
  }, [images, fallbackImage, fallbackCaption]);

  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxSlide, setLightboxSlide] = useState<GalleryImageItem | null>(
    null
  );

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelectedIndex(api.selectedScrollSnap());
    const frame = requestAnimationFrame(onSelect);
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      cancelAnimationFrame(frame);
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  if (slides.length === 0) return null;

  return (
    <section
      className={cn(
        tone === "sand" ? "bg-sand-muted" : "bg-canvas",
        "py-14 lg:py-[72px]",
        className
      )}
    >
      <div className="container-page">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="type-eyebrow text-gold">{eyebrow}</p>
            <h2 className="type-section-title mt-2 text-ink">{title}</h2>
          </div>

          <p className="type-meta tabular-nums text-ink-soft">
            {String(selectedIndex + 1).padStart(2, "0")} /{" "}
            {String(slides.length).padStart(2, "0")}
          </p>
        </div>

        <Carousel
          setApi={setApi}
          opts={{ align: "start", loop: slides.length > 1 }}
          className="w-full"
        >
          <CarouselContent>
            {slides.map((slide, index) => (
              <CarouselItem
                key={`${slide.url}-${index}`}
                className={cn(
                  slides.length === 1
                    ? "basis-full"
                    : slides.length === 2
                      ? "md:basis-1/2"
                      : "md:basis-1/2 lg:basis-2/3"
                )}
              >
                <div className="group relative overflow-hidden rounded-[20px] border border-ink/8 bg-forest-900 shadow-card">
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={slide.url}
                      alt={slide.caption || `${title} photo ${index + 1}`}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 800px"
                      className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
                    />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                    {slide.caption ? (
                      <p className="line-clamp-2 text-[0.8125rem] font-medium text-white/90">
                        {slide.caption}
                      </p>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      onClick={() => setLightboxSlide(slide)}
                      aria-label="View larger image"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-ember"
                    >
                      <Expand className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          {slides.length > 1 && (
            <div className="mt-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {slides.map((slide, idx) => (
                  <button
                    key={`dot-${slide.url}-${idx}`}
                    type="button"
                    onClick={() => api?.scrollTo(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={cn(
                      "h-2 rounded-full transition-all",
                      selectedIndex === idx
                        ? "w-7 bg-ember"
                        : "w-2 bg-ink/20 hover:bg-ink/40"
                    )}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <CarouselPrevious className="static h-10 w-10 translate-y-0 border-ink/15 bg-white text-ink hover:border-ember hover:bg-ember hover:text-white" />
                <CarouselNext className="static h-10 w-10 translate-y-0 border-ink/15 bg-white text-ink hover:border-ember hover:bg-ember hover:text-white" />
              </div>
            </div>
          )}
        </Carousel>
      </div>

      <Dialog
        open={Boolean(lightboxSlide)}
        onOpenChange={(open) => !open && setLightboxSlide(null)}
      >
        <DialogContent className="max-w-4xl border-0 bg-ink p-2 text-white sm:p-3">
          <DialogTitle className="sr-only">
            {lightboxSlide?.caption || title}
          </DialogTitle>
          {lightboxSlide && (
            <div className="space-y-2">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-black">
                <Image
                  src={lightboxSlide.url}
                  alt={lightboxSlide.caption || title}
                  fill
                  sizes="90vw"
                  className="object-contain"
                />
              </div>
              {lightboxSlide.caption && (
                <p className="px-2 pb-1 text-center text-xs text-white/80">
                  {lightboxSlide.caption}
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
