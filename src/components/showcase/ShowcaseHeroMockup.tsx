"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { ShowcaseGalleryCard } from "@/lib/showcase-gallery";
import styles from "./ShowcaseHero.module.css";

/**
 * Carousel implementation for ProductShowcase (`mode="carousel"`).
 * Keep this surface visually unchanged — ProductShowcase owns mode switching.
 *
 * Future:
 * Replace carousel with autoplay product demonstration when Hero flips to
 * `mode="interactive"` or `mode="video"` (WebM). Do not redesign this chrome
 * solely for that switch; match the stage aspect in ProductShowcase instead.
 */

/**
 * Render width before scale-down. Lower than a true desktop canvas so the
 * landing fills the browser chrome more tightly (less empty margin).
 */
const DESIGN_WIDTH = 980;
/** Keep the browser frame size; only the page inside zooms up. */
const ASPECT = 0.72;
const AUTOPLAY_MS = 4500;

function previewAddress(href: string): string {
  try {
    const url = new URL(href, "https://sniporder.com");
    return `${url.pathname}${url.search}`;
  } catch {
    return href;
  }
}

function PreviewPane({
  card,
  active,
}: {
  card: ShowcaseGalleryCard;
  active: boolean;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / DESIGN_WIDTH);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!active) setLoaded(false);
  }, [active, card.previewHref]);

  const iframeHeight = frameRef.current
    ? (frameRef.current.clientWidth * ASPECT) / scale
    : DESIGN_WIDTH * ASPECT;

  return (
    <div
      ref={frameRef}
      className="relative w-full overflow-hidden bg-white"
      style={{ aspectRatio: `1 / ${ASPECT}` }}
    >
      {!loaded && (
        <div
          className="absolute inset-0 bg-gradient-to-br from-white to-neutral-50"
          aria-hidden
        />
      )}
      {active ? (
        <iframe
          src={card.previewHref}
          title={card.title}
          loading="eager"
          tabIndex={-1}
          aria-hidden
          onLoad={() => setLoaded(true)}
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
          style={{
            width: `${DESIGN_WIDTH}px`,
            height: `${iframeHeight}px`,
            transform: `scale(${scale})`,
          }}
        />
      ) : null}
    </div>
  );
}

export function ShowcaseHeroMockup({
  cards,
  fallbackHref,
  fallbackLabel,
}: {
  cards: ShowcaseGalleryCard[];
  /** Used when gallery has no cards — featured storefront preview. */
  fallbackHref: string;
  fallbackLabel: string;
}) {
  const slides: ShowcaseGalleryCard[] =
    cards.length > 0
      ? cards
      : [
          {
            tenantSlug: "featured",
            landingSlug: "preview",
            title: fallbackLabel,
            tenantName: "Sniporder",
            previewHref: fallbackHref,
            liveHref: fallbackHref,
          },
        ];

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const active = slides[index] ?? slides[0]!;
  const addressLabel = previewAddress(active.previewHref);

  const goTo = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (paused || count <= 1) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, count]);

  return (
    <div
      className={`${styles.enter} ${styles.enterDelay2}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="overflow-hidden rounded-[22px] border border-neutral-200/90 bg-white shadow-[0_28px_56px_-14px_rgba(15,23,42,0.14),0_10px_24px_-8px_rgba(15,23,42,0.08)]">
        <div className="flex items-center gap-3 border-b border-neutral-100 bg-neutral-50/90 px-4 py-3">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
          <div className="min-w-0 flex-1 truncate rounded-md border border-neutral-200/70 bg-white px-3 py-1.5 text-center text-[11px] text-neutral-400 sm:text-xs">
            {addressLabel}
          </div>
        </div>

        <div className="relative overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {slides.map((card, i) => (
              <div
                key={`${card.tenantSlug}/${card.landingSlug}`}
                className="w-full shrink-0"
                aria-hidden={i !== index}
              >
                <PreviewPane card={card} active={Math.abs(i - index) <= 1} />
              </div>
            ))}
          </div>

          {count > 1 ? (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="আগের থিম"
                className="absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200/80 bg-white/95 text-neutral-600 shadow-md backdrop-blur-sm transition hover:text-[#059669] active:scale-95 sm:left-3 sm:h-10 sm:w-10"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="পরের থিম"
                className="absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200/80 bg-white/95 text-neutral-600 shadow-md backdrop-blur-sm transition hover:text-[#059669] active:scale-95 sm:right-3 sm:h-10 sm:w-10"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-neutral-100 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight text-neutral-900">
              {active.title}
            </p>
            <p className="truncate text-xs text-neutral-500">{active.tenantName}</p>
          </div>
          {count > 1 ? (
            <div className="flex shrink-0 items-center gap-1.5">
              {slides.map((card, i) => (
                <button
                  key={`${card.tenantSlug}/${card.landingSlug}-dot`}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`থিম ${i + 1}`}
                  aria-current={i === index}
                  className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                    i === index ? "w-5 bg-[#059669]" : "w-1.5 bg-neutral-300 hover:bg-neutral-400"
                  }`}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
