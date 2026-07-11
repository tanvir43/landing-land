"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  lbcCtaPrimary,
  lbcCtaSecondary,
  lbcDepthCinematic,
  lbcEyebrow,
  lbcGutter,
  lbcInset,
  lbcMax,
} from "./lbc-layout";
import {
  lbcCheckoutHref,
  lbcDefaultHeroCta,
  lbcLeadingVar,
  lbcPreferCompactLayout,
} from "./lbc-utils";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

/**
 * Cinematic campaign hero — asymmetric editorial composition, layered depth,
 * luxury typography. Not a centered ecommerce hero.
 */
export function LbcCinematicHero({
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
  const compact = lbcPreferCompactLayout(previewViewport);
  const leading = lbcLeadingVar(locale);
  const defaults = lbcDefaultHeroCta(locale);
  const primaryHref = lbcCheckoutHref(checkoutAnchorId);
  const banner = block.bannerUrl?.trim() || null;
  const hasBanner = Boolean(banner);
  const textureUrl = block.imageSectionUrl?.trim() || null;
  const showTexture = block.imageSectionEnabled === true && Boolean(textureUrl);

  const copyPanel = (
    <div
      className={`${lbcInset} ${lbcDepthCinematic} p-6 sm:p-8 lg:p-10 ${
        compact ? "max-w-none" : "max-w-lg xl:max-w-xl"
      }`}
    >
      <EditableText
        as="p"
        blockId={block.id}
        path="eyebrow"
        value={block.eyebrow}
        hideWhenEmpty
        placeholder="Eyebrow label"
        ariaLabel="Hero eyebrow"
        className={lbcEyebrow}
        style={{ lineHeight: leading }}
      />
      <EditableText
        as="h1"
        blockId={block.id}
        path="heading"
        value={block.heading}
        placeholder="Hero heading"
        ariaLabel="Hero heading"
        className="mt-4 font-display font-semibold tracking-tight text-[var(--lp-text)] text-pretty"
        style={{
          fontSize: compact ? "var(--lp-text-3xl)" : "clamp(2rem, 5.8vw, 3.5rem)",
          lineHeight: locale === "bn" ? 1.1 : 1.04,
          maxWidth: compact ? "18ch" : "14ch",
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
        className="mt-6 max-w-prose font-light text-[var(--lp-muted)]"
        style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
      />
      <motion.div
        className="mt-10 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center"
        initial={reduced ? false : { opacity: 0, y: 14 }}
        animate={reduced ? undefined : { opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5, ease: "easeOut" }}
      >
        <a href={primaryHref} className={lbcCtaPrimary}>
          <EditableText
            as="span"
            blockId={block.id}
            path="ctaLabel"
            value={block.ctaLabel}
            placeholder={defaults.primary}
            ariaLabel="Hero button label"
          />
        </a>
        <a href="#lp-brand-philosophy" className={lbcCtaSecondary}>
          <EditableText
            as="span"
            blockId={block.id}
            path="secondaryCtaLabel"
            value={block.secondaryCtaLabel}
            placeholder={defaults.secondary}
            ariaLabel="Hero secondary link label"
          />
        </a>
      </motion.div>
    </div>
  );

  if (!hasBanner) {
    return (
      <header
        className="relative min-h-[min(92svh,720px)] overflow-hidden bg-[var(--lp-bg)]"
        data-maslama-vc="hero"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_20%,color-mix(in_srgb,var(--lp-accent)_14%,transparent),transparent_70%),radial-gradient(ellipse_70%_55%_at_18%_85%,color-mix(in_srgb,var(--lp-primary)_22%,transparent),transparent_72%)]"
          aria-hidden
        />
        <div
          className={`${lbcMax} ${lbcGutter} relative z-10 flex min-h-[min(92svh,720px)] flex-col justify-end pb-16 pt-24 sm:pb-20 sm:pt-28`}
        >
          <div className={compact ? "w-full" : "w-full max-w-xl lg:max-w-2xl"}>{copyPanel}</div>
          <div className="mt-10 overflow-hidden border border-[var(--lp-border)]/40">
            <EditableMediaSlot
              blockId={block.id}
              slot="lbc.hero.masthead"
              label="Hero masthead"
              src={null}
              alt=""
              priority
              className="w-full !aspect-[4/5] sm:!aspect-[16/10] !max-h-[min(48svh,380px)]"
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
    <CinematicMasthead
      block={block}
      banner={banner!}
      compact={compact}
      copyPanel={copyPanel}
      reduced={reduced ?? false}
      showTexture={showTexture}
      textureUrl={textureUrl}
    />
  );
}

function CinematicMasthead({
  block,
  banner,
  compact,
  copyPanel,
  reduced,
  showTexture,
  textureUrl,
}: {
  block: HeroBlock;
  banner: string;
  compact: boolean;
  copyPanel: ReactNode;
  reduced: boolean;
  showTexture: boolean;
  textureUrl: string | null;
}) {
  const editing = Boolean(useEditController());

  return (
    <header
      className="relative min-h-[min(100svh,900px)] overflow-hidden bg-[var(--lp-bg)]"
      data-maslama-vc="hero"
    >
      <div className="absolute inset-0 lg:grid lg:grid-cols-12">
        <motion.div
          className={`relative overflow-hidden lg:col-span-7 lg:col-start-6 ${
            compact ? "min-h-[52svh]" : "min-h-[58svh] lg:min-h-full"
          }`}
          initial={reduced ? false : { scale: 1.04 }}
          animate={reduced ? undefined : { scale: 1 }}
          transition={reduced ? undefined : { duration: 22, ease: "linear" }}
        >
          <EditableMediaSlot
            blockId={block.id}
            slot="lbc.hero.masthead"
            label="Hero masthead"
            src={banner}
            alt=""
            priority
            className="h-full min-h-[52svh] w-full object-cover lg:min-h-full"
            objectFit={block.bannerObjectFit ?? "cover"}
            objectPosition={block.bannerObjectPosition}
            urlPath="bannerUrl"
            imageIdPath="bannerTenantImageId"
            fitPath="bannerObjectFit"
            positionPath="bannerObjectPosition"
            currentImageId={block.bannerTenantImageId}
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--lp-bg)] via-[var(--lp-bg)]/55 to-transparent lg:via-[var(--lp-bg)]/25"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--lp-bg)] via-transparent to-black/20"
            aria-hidden
          />
        </motion.div>
      </div>

      {(showTexture && textureUrl) || editing ? (
        <div className={`${lbcMax} ${lbcGutter} absolute bottom-8 right-0 z-20 hidden w-32 opacity-40 lg:block xl:w-40`}>
          <EditableMediaSlot
            blockId={block.id}
            slot="lbc.hero.texture"
            label="Hero texture"
            src={textureUrl}
            alt=""
            className="w-full"
            objectFit={block.imageSectionObjectFit}
            objectPosition={block.imageSectionObjectPosition}
            urlPath="imageSectionUrl"
            imageIdPath="imageSectionTenantImageId"
            fitPath="imageSectionObjectFit"
            positionPath="imageSectionObjectPosition"
            currentImageId={block.imageSectionTenantImageId}
          />
        </div>
      ) : null}

      <div
        className={`${lbcMax} ${lbcGutter} relative z-10 flex min-h-[min(100svh,900px)] flex-col justify-end pb-14 pt-20 sm:pb-20 lg:absolute lg:inset-0 lg:justify-center lg:pb-0 lg:pt-0`}
      >
        <motion.div
          className={compact ? "w-full" : "w-full max-w-lg lg:max-w-xl"}
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={reduced ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          {copyPanel}
        </motion.div>
      </div>
    </header>
  );
}
