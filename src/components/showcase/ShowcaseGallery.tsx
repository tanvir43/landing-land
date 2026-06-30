"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";

import type { ShowcaseGalleryCard } from "@/lib/showcase-gallery";

/** Desktop width the landing page is rendered at inside the preview before scaling down. */
const DESIGN_WIDTH = 1280;
/** Preview viewport aspect ratio (height / width). A taller frame shows more of the page. */
const ASPECT = 0.62;
/** Auto-advance interval in milliseconds. */
const AUTOPLAY_MS = 5000;

function PreviewFrame({ card, active }: { card: ShowcaseGalleryCard; active: boolean }) {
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

  const iframeHeight = frameRef.current
    ? (frameRef.current.clientWidth * ASPECT) / scale
    : DESIGN_WIDTH * ASPECT;

  return (
    <div
      ref={frameRef}
      className="relative w-full overflow-hidden bg-neutral-100"
      style={{ aspectRatio: `1 / ${ASPECT}` }}
    >
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-neutral-100 to-neutral-200" />
      )}
      {/* Only the active slide (and its immediate neighbours) mount the iframe so
          we never load every theme at once. */}
      {active ? (
        <iframe
          src={card.previewHref}
          title={card.title}
          loading="lazy"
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

function Slide({ card, active }: { card: ShowcaseGalleryCard; active: boolean }) {
  return (
    <a
      href={card.liveHref}
      target="_blank"
      rel="noopener noreferrer"
      className="group block overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-lg transition hover:shadow-xl"
    >
      <div className="relative">
        <PreviewFrame card={card} active={active} />
        <div className="absolute inset-0 bg-transparent transition group-hover:bg-emerald-900/5" />
        <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-sm font-medium text-neutral-700 opacity-0 shadow-sm backdrop-blur transition group-hover:opacity-100">
          <ExternalLink className="h-4 w-4" />
          খুলুন
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-neutral-900 sm:text-lg">
            {card.title}
          </p>
          <p className="truncate text-sm text-neutral-500">{card.tenantName}</p>
        </div>
        <ExternalLink className="h-5 w-5 shrink-0 text-neutral-400 transition group-hover:text-[#059669]" />
      </div>
    </a>
  );
}

export function ShowcaseGallery({ cards }: { cards: ShowcaseGalleryCard[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = cards.length;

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

  if (count === 0) return null;

  return (
    <section id="examples" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#059669]">
          লাইভ উদাহরণ
        </p>
        <h2 className="mt-3 text-2xl font-bold text-neutral-900 sm:text-3xl">
          Sniporder-এ তৈরি কিছু ল্যান্ডিং পেজ
        </h2>
        <p className="mt-4 text-base leading-relaxed text-neutral-600">
          আমাদের সব থিম একে একে দেখুন। যেকোনো পেজে ক্লিক করে লাইভ ল্যান্ডিং পেজটি ব্রাউজারে খুলে দেখুন।
        </p>
      </div>

      <div
        className="relative mx-auto mt-12 max-w-5xl"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="overflow-hidden rounded-2xl">
          <div
            className="flex transition-transform duration-700 ease-out"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {cards.map((card, i) => (
              <div
                key={`${card.tenantSlug}/${card.landingSlug}`}
                className="w-full shrink-0 px-1"
                aria-hidden={i !== index}
              >
                {/* Mount the iframe for the current slide and its neighbours only. */}
                <Slide card={card} active={Math.abs(i - index) <= 1} />
              </div>
            ))}
          </div>
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="আগের থিম"
              className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white/95 text-neutral-700 shadow-md backdrop-blur transition hover:bg-white hover:text-[#059669] sm:-left-5"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="পরের থিম"
              className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white/95 text-neutral-700 shadow-md backdrop-blur transition hover:bg-white hover:text-[#059669] sm:-right-5"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="mt-7 flex items-center justify-center gap-2.5">
          {cards.map((card, i) => (
            <button
              key={`${card.tenantSlug}/${card.landingSlug}`}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`থিম ${i + 1}`}
              aria-current={i === index}
              className={`h-2.5 rounded-full transition-all ${
                i === index
                  ? "w-7 bg-[#059669]"
                  : "w-2.5 bg-neutral-300 hover:bg-neutral-400"
              }`}
            />
          ))}
        </div>
      )}

      <div className="mt-10 flex justify-center">
        <Link
          href="/templates"
          className="inline-flex items-center gap-2 rounded-lg bg-[#059669] px-6 py-3 text-base font-semibold text-white shadow-md transition hover:bg-[#047857]"
        >
          সব টেমপ্লেট ও মূল্য দেখুন
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
