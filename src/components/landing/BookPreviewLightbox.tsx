"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { OptimizedImage } from "@/components/landing-builder/OptimizedImage";

type Props = {
  images: string[];
  initialIndex: number;
  open: boolean;
  onClose: () => void;
  productName: string;
  locale?: "en" | "bn";
};

/**
 * Tap-to-zoom lightbox for educational book preview pages.
 * Closes on backdrop tap or Escape; arrow keys navigate when multiple images.
 */
export function BookPreviewLightbox({
  images,
  initialIndex,
  open,
  onClose,
  productName,
  locale = "bn",
}: Props) {
  const [index, setIndex] = useState(initialIndex);

  useEffect(() => {
    if (open) setIndex(initialIndex);
  }, [open, initialIndex]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (images.length < 2) return;
      if (e.key === "ArrowLeft") {
        setIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "ArrowRight") {
        setIndex((i) => Math.min(images.length - 1, i + 1));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, images.length]);

  if (!open || images.length === 0) return null;

  const src = images[index] ?? images[0];
  const closeLabel = locale === "bn" ? "বন্ধ করুন" : "Close";
  const prevLabel = locale === "bn" ? "আগের ছবি" : "Previous image";
  const nextLabel = locale === "bn" ? "পরের ছবি" : "Next image";
  const dialogLabel =
    locale === "bn"
      ? `${productName} — প্রিভিউ ছবি`
      : `${productName} — preview image`;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 px-3 py-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6"
      role="dialog"
      aria-modal="true"
      aria-label={dialogLabel}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[2] rounded-full bg-black/50 p-2.5 text-white transition hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:right-5"
        aria-label={closeLabel}
      >
        <X className="h-5 w-5" aria-hidden />
      </button>

      {images.length > 1 ? (
        <>
          <button
            type="button"
            disabled={index === 0}
            onClick={(e) => {
              e.stopPropagation();
              setIndex((i) => Math.max(0, i - 1));
            }}
            className="absolute left-2 top-1/2 z-[2] -translate-y-1/2 rounded-full bg-black/50 p-2 text-white transition hover:bg-black/70 disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:left-4"
            aria-label={prevLabel}
          >
            <ChevronLeft className="h-6 w-6" aria-hidden />
          </button>
          <button
            type="button"
            disabled={index === images.length - 1}
            onClick={(e) => {
              e.stopPropagation();
              setIndex((i) => Math.min(images.length - 1, i + 1));
            }}
            className="absolute right-2 top-1/2 z-[2] -translate-y-1/2 rounded-full bg-black/50 p-2 text-white transition hover:bg-black/70 disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:right-4"
            aria-label={nextLabel}
          >
            <ChevronRight className="h-6 w-6" aria-hidden />
          </button>
        </>
      ) : null}

      <div
        className="relative h-[min(82svh,720px)] w-full max-w-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <OptimizedImage
          src={src}
          alt={`${productName} — ${index + 1} / ${images.length}`}
          fill
          className="object-contain"
          sizes="100vw"
          quality={90}
          priority
        />
      </div>

      {images.length > 1 ? (
        <p
          className="pointer-events-none absolute bottom-[max(0.75rem,env(safe-area-inset-bottom))] text-sm font-medium text-white/80"
          aria-live="polite"
        >
          {index + 1} / {images.length}
        </p>
      ) : null}
    </div>
  );
}
