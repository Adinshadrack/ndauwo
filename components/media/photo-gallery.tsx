"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { GalleryImageItem } from "@/types/tour";

interface PhotoGalleryProps {
  images?: GalleryImageItem[];
  fallbackImage?: string;
  fallbackCaption?: string;
  /** What the photographs are of — the safari or the park — used in alt text. */
  subject: string;
  title: string;
  className?: string;
}

/**
 * Slight rest angle per print, cycled. Sub-degree values only: enough that the
 * set reads as prints laid on a surface rather than cards in a grid, little
 * enough that nothing looks crooked. `group-hover:rotate-0` squares each print
 * as it is approached, so the tilt never fights with the pointer.
 */
const TILTS = [
  "rotate-[-1deg]",
  "rotate-[0.8deg]",
  "rotate-[-0.6deg]",
] as const;

/** Print geometry, kept here so the trailing action tile can match the height. */
const PRINT_HEIGHT = "h-[232px] lg:h-[300px]";
const PRINT_BOX = "h-[244px] lg:h-[312px]";

/**
 * The gallery on a category, tour or destination page.
 *
 * These sets are small — the CMS most often carries two or three photographs —
 * so the previous "one plate plus a numbered shot list" hid most of the set
 * behind a list and read as an archive. This shows every photograph as a print
 * in a sand trough, laid out end to end, and ends the strip on the action
 * rather than floating a button somewhere else. Only when the set outgrows the
 * row does it behave like a carousel; the drag, the phone markers and the
 * count are there for that case, not for the common one.
 *
 * Captions are frequently empty in the CMS, so nothing in the layout reserves a
 * line for them: position carries the information instead.
 */
export function PhotoGallery({
  images,
  fallbackImage,
  fallbackCaption,
  subject,
  title,
  className,
}: PhotoGalleryProps) {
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

  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [api, setApi] = useState<CarouselApi>();
  const [active, setActive] = useState(0);
  /** Where a horizontal drag began, so a swipe can move through the set. */
  const swipeStart = useRef<number | null>(null);

  const total = slides.length;
  const isSingle = total === 1;

  const altFor = useCallback(
    (index: number) =>
      slides[index]?.caption ?? `${subject} photograph ${index + 1}`,
    [slides, subject],
  );

  const step = useCallback(
    (direction: 1 | -1) => {
      setOpenIndex((current) => {
        if (current === null) return current;
        return (current + direction + total) % total;
      });
    },
    [total],
  );

  // Markers and the counter only matter once the strip overflows its row.
  useEffect(() => {
    if (!api) return;

    const sync = () => setActive(api.selectedScrollSnap());

    const frame = requestAnimationFrame(sync);
    api.on("select", sync);
    api.on("reInit", sync);

    return () => {
      cancelAnimationFrame(frame);
      api.off("select", sync);
      api.off("reInit", sync);
    };
  }, [api]);

  useEffect(() => {
    if (openIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openIndex, step]);

  if (total === 0) return null;

  const headingId = `gallery-${subject.replace(/\s+/g, "-").toLowerCase()}`;
  const lightboxImage = openIndex === null ? null : slides[openIndex];

  /** The strip's terminus: the same action the header used to carry. */
  const actionTile = (
    <button
      type="button"
      onClick={() => setOpenIndex(0)}
      className="flex w-full flex-col items-center justify-center gap-2.5 rounded-xl bg-sand-muted px-2 text-ink ring-1 ring-inset ring-ink/10 transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
    >
      <Expand className="h-4 w-4 text-ember" strokeWidth={1.8} aria-hidden="true" />
      <span className="text-[10px] font-bold uppercase leading-tight tracking-[0.1em] text-center lg:text-[11px]">
        Open gallery
      </span>
    </button>
  );

  return (
    <section
      aria-labelledby={headingId}
      className={cn("bg-canvas py-12 lg:py-16", className)}
    >
      <div className="container-page">
        <div className="rounded-[var(--card-radius)] bg-sand p-4 shadow-[inset_0_2px_0_rgba(255,255,255,0.55),inset_0_-16px_26px_-20px_rgba(17,17,15,0.40)] sm:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2
              id={headingId}
              className="type-section-title text-[1.1875rem] text-ink sm:text-[1.5rem]"
            >
              {title}
            </h2>

            <span className="inline-flex h-6 items-center rounded-full bg-sand-muted px-2.5 text-[0.6875rem] font-bold tabular-nums text-ink">
              {total} {total === 1 ? "photograph" : "photographs"}
            </span>
          </div>

          {isSingle ? (
            <div className="mt-4 flex items-stretch gap-3">
              <button
                type="button"
                onClick={() => setOpenIndex(0)}
                aria-label={`Open photograph 1 of ${total}: ${altFor(0)}`}
                className="group min-w-0 flex-1 rounded-xl bg-[#FFFDF8] p-1.5 shadow-[0_16px_30px_-22px_rgba(17,17,15,0.75),inset_0_1px_0_rgba(255,255,255,0.95)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
              >
                <span className="relative block h-[220px] overflow-hidden rounded-lg bg-forest-900 sm:h-[320px] lg:h-[380px]">
                  <Image
                    src={slides[0].url}
                    alt={altFor(0)}
                    fill
                    sizes="(max-width: 1024px) 86vw, 1100px"
                    className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                </span>
              </button>

              <div className="w-[92px] shrink-0 lg:w-[120px]">{actionTile}</div>
            </div>
          ) : (
            <>
              <Carousel
                setApi={setApi}
                opts={{ align: "start", containScroll: "trimSnaps" }}
                className="mt-4"
              >
                <CarouselContent className="-ml-3">
                  {slides.map((slide, index) => (
                    <CarouselItem
                      key={`${slide.url}-${index}`}
                      className="basis-[86%] pl-3 sm:basis-[46%] lg:basis-[300px]"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenIndex(index)}
                        aria-label={`Open photograph ${index + 1} of ${total}: ${altFor(index)}`}
                        className={cn(
                          "group block w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine",
                          PRINT_BOX,
                        )}
                      >
                        <span
                          className={cn(
                            "block h-full rounded-xl bg-[#FFFDF8] p-1.5 shadow-[0_16px_30px_-22px_rgba(17,17,15,0.75),inset_0_1px_0_rgba(255,255,255,0.95)] transition-transform duration-500 group-hover:rotate-0",
                            TILTS[index % TILTS.length],
                          )}
                        >
                          <span
                            className={cn(
                              "relative block overflow-hidden rounded-lg bg-forest-900",
                              PRINT_HEIGHT,
                            )}
                          >
                            <Image
                              src={slide.url}
                              alt={altFor(index)}
                              fill
                              sizes="(max-width: 640px) 86vw, (max-width: 1024px) 46vw, 300px"
                              className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                            />
                          </span>
                        </span>
                      </button>
                    </CarouselItem>
                  ))}

                  <CarouselItem className="basis-[60%] pl-3 sm:basis-[30%] lg:basis-[120px]">
                    <div className={PRINT_BOX}>{actionTile}</div>
                  </CarouselItem>
                </CarouselContent>
              </Carousel>

              {/* Position, only where the row can overflow. */}
              <div className="mt-3 flex items-center gap-1.5 lg:hidden">
                {slides.map((slide, index) => (
                  <button
                    key={`marker-${slide.url}-${index}`}
                    type="button"
                    onClick={() => api?.scrollTo(index)}
                    aria-label={`Show photograph ${index + 1}`}
                    aria-current={index === active}
                    className="flex h-6 w-6 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-pine"
                  >
                    <span
                      className={cn(
                        "block h-[3px] rounded-full transition-all duration-300",
                        index === active
                          ? "w-[26px] bg-pine"
                          : "w-[10px] bg-ink/20",
                      )}
                    />
                  </button>
                ))}

                <span className="ml-auto text-[0.625rem] font-semibold tabular-nums tracking-[0.06em] text-ink-soft">
                  {active + 1} / {total}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/*
        The viewer used to be a card with a fixed 16:10 frame and `object-contain`,
        which on portrait photographs meant a letterboxed sliver inside two nested
        dark boxes. It is now a stage: full viewport, the photograph sized by its
        own aspect ratio against the available height, navigation at the edges.
      */}
      <Dialog
        open={openIndex !== null}
        onOpenChange={(open) => !open && setOpenIndex(null)}
      >
        <DialogContent
          showCloseButton={false}
          className="gap-0 border-0 p-0 text-white"
          /*
            The primitive centres itself with `top-1/2 left-1/2 -translate-*` and
            caps its width at `100% - 2rem`. Those are utilities on the same
            properties as the full-bleed layout needed here, so they are stated
            inline rather than fought with class ordering.
          */
          style={{
            top: 0,
            left: 0,
            // Tailwind v4 compiles `-translate-x-1/2` to the `translate`
            // property, not `transform`, so both have to be cleared or the
            // panel sits half its size off the top-left corner.
            translate: "none",
            transform: "none",
            width: "100vw",
            maxWidth: "100vw",
            height: "100dvh",
            padding: 0,
            borderRadius: 0,
            backgroundColor: "#0A0C09",
          }}
        >
          <DialogTitle className="sr-only">
            {lightboxImage ? altFor(openIndex ?? 0) : title}
          </DialogTitle>

          {lightboxImage ? (
            <div className="flex h-dvh w-full flex-col">
              <div className="flex shrink-0 items-center justify-between px-4 pt-4 sm:px-6">
                <p className="text-[0.6875rem] font-bold tabular-nums tracking-[0.16em] text-white/55">
                  {String((openIndex ?? 0) + 1).padStart(2, "0")}
                  <span className="mx-1.5 text-white/25">/</span>
                  {String(total).padStart(2, "0")}
                </p>

                <DialogClose
                  render={
                    <button
                      type="button"
                      aria-label="Close gallery"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    />
                  }
                >
                  <X className="h-4.5 w-4.5" strokeWidth={2} aria-hidden="true" />
                </DialogClose>
              </div>

              <div
                className="relative min-h-0 flex-1 px-3 py-3 sm:px-20 sm:py-4"
                onTouchStart={(event) => {
                  swipeStart.current = event.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(event) => {
                  const started = swipeStart.current;
                  swipeStart.current = null;
                  if (started === null) return;

                  const moved = (event.changedTouches[0]?.clientX ?? started) - started;
                  if (Math.abs(moved) > 48) step(moved < 0 ? 1 : -1);
                }}
              >
                {/* Sand-toned mat behind the photograph keeps light images from
                    bleeding into a pure black stage. */}
                <div className="relative h-full w-full rounded-sm bg-[#11140F]">
                  <Image
                    key={lightboxImage.url}
                    src={lightboxImage.url}
                    alt={altFor(openIndex ?? 0)}
                    fill
                    sizes="100vw"
                    className="object-contain"
                  />
                </div>

                {total > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label="Previous photograph"
                      className="absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-5"
                    >
                      <ChevronLeft className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label="Next photograph"
                      className="absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-5"
                    >
                      <ChevronRight className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </>
                ) : null}
              </div>

              <div className="shrink-0 px-4 pb-5 sm:px-6">
                <p className="mx-auto max-w-2xl text-center text-xs leading-relaxed text-white/70 sm:text-[0.8125rem]">
                  {lightboxImage.caption ?? subject}
                </p>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
