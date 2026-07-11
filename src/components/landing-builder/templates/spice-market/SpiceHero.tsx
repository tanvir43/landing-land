"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { blockCtaButtonStyle } from "@/lib/cta-button-style";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useHeavyMotionEnabled } from "./_motion";

/**
 * Heritage-editorial hero for the spice-market template.
 *
 * - Full-bleed banner with a slow ken-burns zoom (desktop only).
 * - Warm vignette + saffron→brick gradient using `color-mix` so the
 *   overlay tracks the theme's primary/accent colors.
 * - Oversized display-serif heading that scales fluidly via `clamp`.
 * - Eyebrow is preceded by a thin gold rule and rendered in small-caps.
 * - CTA is a pill with an animated arrow and subtle hover lift.
 * - Scroll indicator at the bottom with a gentle bounce loop.
 */
export function SpiceHero({
  block,
  checkoutAnchorId,
  locale,
}: {
  block: Extract<LandingBlock, { type: "hero" }>;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
}) {
  const reduced = useReducedMotion();
  const kenBurns = useHeavyMotionEnabled();
  const href = checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
  const scrollLabel =
    locale === "bn" ? "ঐতিহ্য আবিষ্কার করুন" : "Explore the heritage";
  const ctaFallback = locale === "bn" ? "অর্ডার করুন" : "Order now";
  const heroCtaStyle = blockCtaButtonStyle(block);
  const banner = block.bannerUrl?.trim() || null;

  return (
    <header className="relative isolate overflow-hidden" data-maslama-vc="hero">
      <div className="absolute inset-0">
        <motion.div
          className="absolute inset-0"
          initial={kenBurns ? { scale: 1 } : false}
          animate={kenBurns ? { scale: 1.06 } : undefined}
          transition={
            kenBurns
              ? { duration: 20, ease: "easeOut", repeat: Infinity, repeatType: "reverse" }
              : undefined
          }
        >
          <EditableMediaSlot
            blockId={block.id}
            slot="commerce.hero.bannerTall"
            label="Hero banner"
            src={banner}
            alt=""
            priority
            className="absolute inset-0 h-full w-full !aspect-auto !max-h-none min-h-[86vh]"
            wrapperClassName="absolute inset-0 h-full w-full min-h-[86vh]"
            objectFit={block.bannerObjectFit}
            objectPosition={block.bannerObjectPosition}
            urlPath="bannerUrl"
            imageIdPath="bannerTenantImageId"
            fitPath="bannerObjectFit"
            positionPath="bannerObjectPosition"
            currentImageId={block.bannerTenantImageId}
          />
        </motion.div>
        <div
          className="absolute inset-0"
          aria-hidden
          style={{
            backgroundImage: [
              "radial-gradient(ellipse at 50% 30%, transparent 45%, rgba(10,4,2,0.6) 100%)",
              "linear-gradient(180deg, rgba(10,4,2,0.35) 0%, rgba(10,4,2,0.1) 40%, rgba(10,4,2,0.78) 100%)",
              "linear-gradient(135deg, color-mix(in srgb, var(--lp-accent) 22%, transparent) 0%, color-mix(in srgb, var(--lp-primary) 45%, transparent) 100%)",
            ].join(","),
          }}
        />
      </div>

      <div className="relative mx-auto flex min-h-[86vh] min-w-0 max-w-5xl flex-col justify-center px-4 py-20 sm:px-5 sm:py-24 md:py-32">
        <div className="mb-6 flex items-center gap-3">
          <span className="h-px w-10 bg-[var(--lp-accent)]" aria-hidden />
          <EditableText
            as="p"
            blockId={block.id}
            path="eyebrow"
            value={block.eyebrow}
            hideWhenEmpty
            placeholder="Eyebrow label"
            ariaLabel="Hero eyebrow"
            className="font-display text-xs uppercase tracking-[0.32em] text-[var(--lp-accent)]"
          />
        </div>

        <EditableText
          as="h1"
          blockId={block.id}
          path="heading"
          value={block.heading}
          placeholder="Hero heading"
          ariaLabel="Hero heading"
          className="max-w-3xl break-words font-display text-[clamp(1.875rem,5.5vw+0.75rem,6rem)] font-semibold leading-[1.02] tracking-tight text-white drop-shadow-[0_4px_32px_rgba(0,0,0,0.55)]"
        />

        <EditableText
          as="p"
          blockId={block.id}
          path="sub"
          value={block.sub}
          hideWhenEmpty
          multiline
          placeholder="Supporting text"
          ariaLabel="Hero supporting text"
          className="mt-6 max-w-xl break-words text-lg leading-relaxed text-white/90 drop-shadow-[0_2px_20px_rgba(0,0,0,0.45)]"
        />

        <div className="mt-10 flex w-full justify-center">
          <a
            href={href}
            className={`group inline-flex w-full max-w-sm items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold uppercase tracking-wider shadow-[0_24px_48px_-20px_rgba(0,0,0,0.6)] transition hover:-translate-y-0.5 hover:shadow-[0_28px_56px_-18px_rgba(0,0,0,0.7)] sm:inline-flex sm:w-auto sm:max-w-none sm:px-7 ${
              heroCtaStyle ? "" : "bg-[var(--lp-accent)] text-[var(--lp-accent-ink)]"
            }`}
            style={heroCtaStyle}
          >
            <EditableText
              as="span"
              blockId={block.id}
              path="ctaLabel"
              value={block.ctaLabel}
              placeholder={ctaFallback}
              ariaLabel="Hero button label"
            />
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center">
        <motion.div
          className="flex flex-col items-center gap-2 text-white/85"
          animate={reduced ? undefined : { y: [0, 6, 0] }}
          transition={
            reduced
              ? undefined
              : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <span className="font-display text-[0.7rem] uppercase tracking-[0.3em]">
            {scrollLabel}
          </span>
          <ChevronDown className="h-5 w-5" />
        </motion.div>
      </div>
    </header>
  );
}
