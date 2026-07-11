"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import {
  csfChapter,
  csfCtaPrimary,
  csfCtaSecondary,
  csfEyebrow,
  csfGutter,
  csfInset,
  csfMax,
  csfSectionYHero,
} from "./csf-layout";
import {
  csfChapterLabel,
  csfCheckoutHref,
  csfDefaultHeroCta,
  csfLeadingVar,
  csfPreferCompactLayout,
} from "./csf-utils";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

/**
 * Emotional hook hero — pain-forward headline, transformation framing, scroll-stopping CTA.
 */
export function CsfHookHero({
  block,
  checkoutAnchorId,
  locale,
  previewViewport,
}: {
  block: HeroBlock;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const compact = csfPreferCompactLayout(previewViewport);
  const leading = csfLeadingVar(locale);
  const defaults = csfDefaultHeroCta(locale);
  const primaryHref = csfCheckoutHref(checkoutAnchorId);
  const ctaLabel = block.ctaLabel?.trim() || defaults.primary;
  const secondary = block.secondaryCtaLabel?.trim() || defaults.secondary;
  const banner = block.bannerUrl?.trim() || null;
  const hasBanner = Boolean(banner);

  const copy = (
    <div className={`${csfInset} border-[var(--lp-accent)]/20 bg-[var(--lp-surface)]/95 backdrop-blur-sm`}>
      <EditableText
        as="p"
        blockId={block.id}
        path="sectionLabel"
        value={block.sectionLabel?.trim() || csfChapterLabel(locale, 1)}
        placeholder={csfChapterLabel(locale, 1)}
        ariaLabel="Section step label"
        className={csfChapter}
      />
      <EditableText
        as="p"
        blockId={block.id}
        path="eyebrow"
        value={block.eyebrow}
        hideWhenEmpty
        placeholder="Eyebrow"
        ariaLabel="Hero eyebrow"
        className={`${csfEyebrow} mt-3`}
        style={{ lineHeight: leading }}
      />
      <EditableText
        as="h1"
        blockId={block.id}
        path="heading"
        value={block.heading}
        placeholder="Hero heading"
        ariaLabel="Hero heading"
        className="mt-4 max-w-[14ch] font-display font-semibold tracking-tight text-[var(--lp-text)] text-pretty sm:max-w-none"
        style={{
          fontSize: compact ? "var(--lp-text-3xl)" : "clamp(1.875rem, 6vw, 3.25rem)",
          lineHeight: locale === "bn" ? 1.12 : 1.06,
        }}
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
        className="mt-5 max-w-prose text-[var(--lp-muted)]"
        style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
      />
      <motion.div
        className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={reduced ? undefined : { opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.4, ease: "easeOut" }}
      >
        <a href={primaryHref} className={csfCtaPrimary}>
          <EditableText
            as="span"
            blockId={block.id}
            path="ctaLabel"
            value={ctaLabel}
            placeholder="Primary CTA"
            ariaLabel="Hero primary button label"
          />
        </a>
        <a href="#lp-problem-amplify" className={csfCtaSecondary}>
          <EditableText
            as="span"
            blockId={block.id}
            path="secondaryCtaLabel"
            value={secondary}
            placeholder="Secondary CTA"
            ariaLabel="Hero secondary button label"
          />
        </a>
      </motion.div>
    </div>
  );

  if (!hasBanner) {
    return (
      <header
        className="relative overflow-hidden border-b border-[var(--lp-border)]/70 bg-[var(--lp-bg)]"
        data-maslama-vc="hero"
      >
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[var(--lp-accent)]/8 blur-3xl"
          aria-hidden
        />
        <div className={`${csfMax} ${csfGutter} ${csfSectionYHero}`}>
          {copy}
          <div className="mt-8 overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)]/80">
            <EditableMediaSlot
              blockId={block.id}
              slot="csf.hero.hook"
              label="Hero hook image"
              src={null}
              alt=""
              priority
              className="w-full !aspect-[4/5] !max-h-[min(48svh,360px)] sm:!aspect-[16/10] sm:!max-h-[min(42svh,400px)]"
              objectFit={block.bannerObjectFit}
              objectPosition={block.bannerObjectPosition}
              urlPath="bannerUrl"
              imageIdPath="bannerTenantImageId"
              fitPath="bannerObjectFit"
              positionPath="bannerObjectPosition"
              currentImageId={block.bannerTenantImageId}
            />
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="relative bg-[var(--lp-bg)]" data-maslama-vc="hero">
      <motion.div
        className="relative w-full overflow-hidden"
        initial={reduced ? false : { scale: 1.04 }}
        animate={reduced ? undefined : { scale: 1 }}
        transition={reduced ? undefined : { duration: 18, ease: "linear" }}
      >
        <EditableMediaSlot
          blockId={block.id}
          slot="csf.hero.hook"
          label="Hero hook image"
          src={banner}
          alt=""
          priority
          className="w-full"
          objectFit={block.bannerObjectFit}
          objectPosition={block.bannerObjectPosition}
          urlPath="bannerUrl"
          imageIdPath="bannerTenantImageId"
          fitPath="bannerObjectFit"
          positionPath="bannerObjectPosition"
          currentImageId={block.bannerTenantImageId}
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--lp-bg)] via-[var(--lp-bg)]/50 to-black/25"
          aria-hidden
        />
      </motion.div>
      <div className={`${csfMax} ${csfGutter} relative z-10 -mt-16 sm:-mt-24 ${csfSectionYHero}`}>
        <motion.div
          initial={reduced ? false : { y: 16, opacity: 0 }}
          animate={reduced ? undefined : { y: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          {copy}
        </motion.div>
      </div>
    </header>
  );
}
