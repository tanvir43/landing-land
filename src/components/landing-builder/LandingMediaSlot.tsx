"use client";

import { useEffect, useState } from "react";
import type { ImageProps } from "next/image";

import { OptimizedImage } from "@/components/landing-builder/OptimizedImage";
import { LANDING_MEDIA_PLACEHOLDER_PATH } from "@/lib/landing-media-placeholder";
import {
  type LandingMediaSlotConfig,
  type LandingMediaSlotId,
  getLandingMediaSlotConfig,
} from "@/lib/landing-media-slots";
import {
  landingImageObjectClassName,
  type LandingImageObjectFit,
  type LandingImageObjectPosition,
} from "@/lib/landing-image-display";

type Props = {
  slot: LandingMediaSlotId;
  src?: string | null;
  alt: string;
  priority?: boolean;
  quality?: number;
  /** Layout-only wrapper (e.g. `w-full`, `min-w-0`). Never used for aspect/fit/position. */
  className?: string;
  blurDataURL?: string;
  loading?: ImageProps["loading"];
  /**
   * When set (including partial), overrides the slot’s default object-fit / focal alignment.
   * Matches landing editor “Photo in frame” / “Focal point” (`bannerObjectFit`, etc.).
   */
  objectFit?: LandingImageObjectFit;
  objectPosition?: LandingImageObjectPosition;
};

function isLogoSlot(id: LandingMediaSlotId): boolean {
  return id === "trust.logo" || id === "commerce.trust.logoGrid";
}

function slotDefaultFit(cfg: LandingMediaSlotConfig): LandingImageObjectFit {
  return cfg.imageClassName.includes("object-contain") ? "contain" : "cover";
}

/** Slot defaults apply when both overrides are unset; otherwise merge with slot’s default fit (cover vs contain). */
function resolveDisplayImageClassName(
  cfg: LandingMediaSlotConfig,
  objectFit?: LandingImageObjectFit,
  objectPosition?: LandingImageObjectPosition,
): string {
  if (objectFit === undefined && objectPosition === undefined) {
    return cfg.imageClassName;
  }
  return landingImageObjectClassName(objectFit ?? slotDefaultFit(cfg), objectPosition);
}

function placeholderImageClass(slot: LandingMediaSlotId): string {
  if (isLogoSlot(slot)) {
    return "object-contain object-center opacity-45 p-1";
  }
  return "object-cover object-center opacity-[0.68]";
}

function MediaSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 z-[1] animate-pulse bg-[var(--lp-surface-alt)] ${className ?? ""}`}
      aria-hidden
    />
  );
}

function DefaultSlotGraphic({
  slot,
  sizes,
}: {
  slot: LandingMediaSlotId;
  sizes: string;
}) {
  return (
    <OptimizedImage
      src={LANDING_MEDIA_PLACEHOLDER_PATH}
      alt=""
      fill
      className={placeholderImageClass(slot)}
      sizes={sizes}
      loading="lazy"
    />
  );
}

/**
 * Slot-driven landing image — frame/rhythm from registry; optional editor overrides for fit & focal.
 * Empty URL shows a shared placeholder graphic (same idea across sections).
 */
export function LandingMediaSlot({
  slot,
  src,
  alt,
  priority,
  quality,
  className,
  blurDataURL,
  loading,
  objectFit,
  objectPosition,
}: Props) {
  const cfg = getLandingMediaSlotConfig(slot);
  const imageFitClassName = resolveDisplayImageClassName(cfg, objectFit, objectPosition);
  const trimmed = typeof src === "string" ? src.trim() : "";
  const [phase, setPhase] = useState<"empty" | "loading" | "loaded" | "error">(
    () => (trimmed ? "loading" : "empty"),
  );

  useEffect(() => {
    if (!trimmed) {
      setPhase("empty");
      return;
    }
    let cancelled = false;
    setPhase("loading");
    const probe = new window.Image();
    const markLoaded = () => {
      if (!cancelled) setPhase((p) => (p === "error" ? p : "loaded"));
    };
    const markError = () => {
      if (!cancelled) setPhase("error");
    };
    probe.onload = markLoaded;
    probe.onerror = markError;
    probe.src = trimmed;
    // Cached images can finish before React attaches onLoad on the rendered <img>.
    if (probe.complete) {
      if (probe.naturalWidth > 0) markLoaded();
      else markError();
    }
    return () => {
      cancelled = true;
      probe.onload = null;
      probe.onerror = null;
    };
  }, [trimmed]);

  const outer = `${cfg.frameClassName}${className ? ` ${className}` : ""}`;
  const q = quality ?? cfg.defaultQuality ?? 80;
  const loadLazy = loading ?? (priority ? undefined : "lazy");

  if (!trimmed) {
    return (
      <div className={outer}>
        <DefaultSlotGraphic slot={slot} sizes={cfg.sizes} />
        <span className="sr-only">Placeholder image</span>
      </div>
    );
  }

  return (
    <div className={outer}>
      {phase === "loading" ? <MediaSkeleton /> : null}
      {phase === "error" ? (
        <div className="absolute inset-0 z-[2]">
          <DefaultSlotGraphic slot={slot} sizes={cfg.sizes} />
        </div>
      ) : null}
      <OptimizedImage
        src={trimmed}
        alt={alt}
        fill
        className={`${imageFitClassName} ${
          phase === "error" ? "opacity-0" : ""
        }`}
        sizes={cfg.sizes}
        quality={q}
        priority={priority}
        loading={loadLazy}
        placeholder={blurDataURL ? "blur" : "empty"}
        blurDataURL={blurDataURL}
        onLoad={() => setPhase((p) => (p === "error" ? p : "loaded"))}
        onLoadingComplete={() => setPhase((p) => (p === "error" ? p : "loaded"))}
        onError={() => setPhase("error")}
      />
    </div>
  );
}
