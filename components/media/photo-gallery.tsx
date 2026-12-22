"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { CountChip } from "@/components/ui/pill";
import { cn } from "@/lib/utils";
import type { GalleryImageItem } from "@/types/tour";

/** Rows shown beside the anchor plate before the list is capped. */
const MAX_LIST_ROWS = 6;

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
 * A documentary contact sheet: one anchor plate carries the subject, and the
 * remaining photographs are a numbered shot list beside it. The previous version
 * rendered each slide at 2/3 of the container width, so a single photo plus its
 * controls filled the desktop viewport and hid the fact that more existed.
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

  const total = slides.length;
  const isSingle = total === 1;
  const listSlides = slides.slice(1, MAX_LIST_ROWS + 1);
  const remaining = Math.max(0, total - 1 - listSlides.length);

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
  const active = openIndex === null ? null : slides[openIndex];

  return (
    <section
      aria-labelledby={headingId}
      className={cn("bg-canvas py-12 lg:py-16", className)}
    >
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink/12 pb-4">
          <div className="flex flex-wrap items-end gap-x-3 gap-y-2">
            <h2 id={headingId} className="type-section-title text-ink">
              {title}
            </h2>

            <CountChip className="mb-1">
              {total} {total === 1 ? "photograph" : "photographs"}
            </CountChip>
          </div>

          {/* One photograph needs no "open the set" action — the plate itself opens. */}
          {!isSingle ? (
            <button
              type="button"
              onClick={() => setOpenIndex(0)}
              className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-ember px-4 font-[family-name:var(--font-primary)] text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-clay focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              <Expand className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              Open gallery
            </button>
          ) : null}
        </div>

        <div
          className={cn(
            // `grid-cols-1` is `minmax(0, 1fr)`. Without it the implicit column
            // is `auto`, so the longest shot-list caption set the column at its
            // max-content width (425px on a 305px card) and every item — the
            // plate included — spilled past the card and scrolled the page
            // sideways on a phone.
            "mt-5 grid grid-cols-1 gap-4",
            !isSingle &&
              "lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-8",
          )}
        >
          {/* The anchor plate: one photograph, sized by the section, never by the viewport. */}
          <button
            type="button"
            onClick={() => setOpenIndex(0)}
            aria-label={`Open photograph 1 of ${total}: ${altFor(0)}`}
            className={cn(
              "group relative flex w-full overflow-hidden rounded-[6px] bg-forest-900 ring-1 ring-ink/10 transition-shadow hover:shadow-[0_18px_40px_-28px_rgba(17,17,15,0.65)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember",
              isSingle
                ? "h-[240px] sm:h-[340px] lg:h-[420px]"
                : "h-[220px] sm:h-[300px] lg:h-[360px]",
            )}
          >
            <Image
              src={slides[0].url}
              alt={altFor(0)}
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
            />

            <span className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/78 via-black/34 to-transparent px-4 pb-3 pt-10 text-left">
              <span className="min-w-0 flex-1 truncate text-[0.8125rem] font-medium text-white/90">
                {slides[0].caption ?? subject}
              </span>
              <span className="shrink-0 rounded-[3px] bg-white/15 px-2 py-1 text-[0.625rem] font-bold uppercase tracking-[0.14em] text-white/85 backdrop-blur-sm">
                01 / {String(total).padStart(2, "0")}
              </span>
            </span>
          </button>

          {/* The shot list: what else is in the set, in order. */}
          <ol className="flex flex-col content-start gap-1 lg:justify-center">
            {listSlides.map((slide, offset) => {
              const index = offset + 1;

              return (
                <li key={`${slide.url}-${index}`}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(index)}
                    aria-label={`Open photograph ${index + 1} of ${total}: ${altFor(index)}`}
                    className="group flex w-full items-center gap-3 rounded-[4px] px-2 py-2 text-left transition-colors hover:bg-sand-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ember"
                  >
                    <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-[3px] bg-forest-900 ring-1 ring-ink/10">
                      <Image
                        src={slide.url}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                    </span>

                    <span className="min-w-0 flex-1 truncate text-[0.8125rem] font-medium text-ink">
                      {slide.caption ?? `${subject} photograph ${index + 1}`}
                    </span>

                    <span className="shrink-0 font-[family-name:var(--font-body)] text-[0.6875rem] font-semibold tabular-nums text-ink-soft">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </button>
                </li>
              );
            })}

            {remaining > 0 ? (
              <li>
                <button
                  type="button"
                  onClick={() => setOpenIndex(listSlides.length + 1)}
                  className="flex w-full items-center justify-between gap-3 rounded-[4px] border border-dashed border-ink/20 px-3 py-2.5 text-left transition-colors hover:border-ink/35 hover:bg-sand-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ember"
                >
                  <span className="text-[0.75rem] font-semibold text-ink">
                    {remaining} more {remaining === 1 ? "photograph" : "photographs"}
                  </span>

                  <ChevronRight
                    className="h-4 w-4 text-ink-soft"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </button>
              </li>
            ) : null}
          </ol>
        </div>
      </div>

      <Dialog
        open={openIndex !== null}
        onOpenChange={(open) => !open && setOpenIndex(null)}
      >
        <DialogContent className="max-w-[calc(100vw-1rem)] border-0 bg-forest-900 p-2 text-white sm:max-w-5xl sm:p-3">
          <DialogTitle className="sr-only">
            {active ? altFor(openIndex ?? 0) : title}
          </DialogTitle>

          {active ? (
            <div className="space-y-2">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] bg-black">
                <Image
                  src={active.url}
                  alt={altFor(openIndex ?? 0)}
                  fill
                  sizes="90vw"
                  className="object-contain"
                />
              </div>

              <div className="flex items-center justify-between gap-4 px-2 pb-1">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous photograph"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>

                <p className="min-w-0 flex-1 truncate text-center text-xs text-white/80">
                  {active.caption ?? subject}
                  <span className="ml-2 tabular-nums text-white/50">
                    {String((openIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                    {String(total).padStart(2, "0")}
                  </span>
                </p>

                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next photograph"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
