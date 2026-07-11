"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  sceBody,
  sceCtaPrimary,
  sceCtaSecondary,
  sceDepthSoft,
  sceEyebrow,
  sceGutter,
  sceInset,
  sceMax,
  sceSectionYHero,
} from "./sce-layout";
import {
  sceCheckoutHref,
  sceDefaultHeroCta,
  sceLeadingVar,
  scePreferCompactLayout,
} from "./sce-utils";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

const mastheadCompactClass =
  "w-full !aspect-[16/10] !max-h-[min(40svh,280px)] sm:!max-h-[min(44svh,320px)]";

/**
 * Cinematic full-bleed masthead with overlapping inset copy when a banner is set.
 * Without a banner, copy leads and a compact placeholder invites upload (template defaults stay visible).
 */
export function SceImmersiveHero({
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
  const ctrl = useEditController();
  const editing = Boolean(ctrl);
  const reduced = useReducedMotion();
  const compact = scePreferCompactLayout(previewViewport);
  const leading = sceLeadingVar(locale);
  const defaults = sceDefaultHeroCta(locale);
  const primaryHref = sceCheckoutHref(checkoutAnchorId);
  const banner = block.bannerUrl?.trim() || null;
  const hasBanner = Boolean(banner);
  const showTexture =
    block.imageSectionEnabled === true && Boolean(block.imageSectionUrl?.trim());
  const textureUrl = block.imageSectionUrl?.trim() || null;

  const copyPanel = (
    <div
      className={`${sceInset} ${sceDepthSoft} ${compact ? "max-w-none" : "max-w-xl sm:max-w-2xl"}`}
    >
      {block.eyebrow || editing ? (
        <EditableText
          as="p"
          blockId={block.id}
          path="eyebrow"
          value={block.eyebrow}
          hideWhenEmpty={!editing}
          placeholder="Eyebrow label"
          ariaLabel="Hero eyebrow"
          className={sceEyebrow}
          style={{ lineHeight: leading }}
        />
      ) : null}
      <EditableText
        as="h1"
        blockId={block.id}
        path="heading"
        value={block.heading}
        placeholder="Hero heading"
        ariaLabel="Hero heading"
        className="mt-3 max-w-[16ch] font-display font-semibold tracking-tight text-[var(--lp-text)] text-pretty sm:max-w-none"
        style={{
          fontSize: compact ? "var(--lp-text-3xl)" : "clamp(1.875rem, 5.5vw, 3.125rem)",
          lineHeight: locale === "bn" ? 1.1 : 1.06,
        }}
      />
      {block.sub || editing ? (
        <EditableText
          as="p"
          blockId={block.id}
          path="sub"
          value={block.sub}
          hideWhenEmpty={!editing}
          multiline
          placeholder="Supporting text"
          ariaLabel="Hero supporting text"
          className={`${sceBody} mt-5 text-[var(--lp-text)]`}
          style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
        />
      ) : null}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
        <a href={primaryHref} className={sceCtaPrimary}>
          <EditableText
            as="span"
            blockId={block.id}
            path="ctaLabel"
            value={block.ctaLabel}
            placeholder={defaults.primary}
            ariaLabel="Hero button label"
          />
        </a>
        <a href="#lp-product-experience" className={sceCtaSecondary}>
          <EditableText
            as="span"
            blockId={block.id}
            path="secondaryCtaLabel"
            value={block.secondaryCtaLabel}
            placeholder={defaults.secondary}
            ariaLabel="Hero secondary link label"
          />
        </a>
      </div>
    </div>
  );

  const textureBand = showTexture ? (
    <div className={`${sceMax} ${sceGutter} pt-4 sm:pt-6`}>
      <EditableMediaSlot
        blockId={block.id}
        slot="sce.hero.texture"
        label="Hero texture band"
        src={textureUrl}
        alt=""
        className="w-full opacity-90"
        objectFit={block.imageSectionObjectFit}
        objectPosition={block.imageSectionObjectPosition}
        urlPath="imageSectionUrl"
        imageIdPath="imageSectionTenantImageId"
        fitPath="imageSectionObjectFit"
        positionPath="imageSectionObjectPosition"
        currentImageId={block.imageSectionTenantImageId}
      />
    </div>
  ) : null;

  if (!hasBanner) {
    return (
      <header
        className="border-b border-[var(--lp-border)]/60 bg-[var(--lp-bg)] pb-12 pt-8 sm:pb-14 sm:pt-10"
        data-maslama-vc="hero"
      >
        {textureBand}
        <div className={`${sceMax} ${sceGutter}`}>
          {copyPanel}
          <div className="mt-8 overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)]/80">
            <EditableMediaSlot
              blockId={block.id}
              slot="sce.hero.masthead"
              label="Hero masthead"
              src={null}
              alt=""
              priority
              className={mastheadCompactClass}
              objectFit={block.bannerObjectFit}
              objectPosition={block.bannerObjectPosition}
              urlPath="bannerUrl"
              imageIdPath="bannerTenantImageId"
              fitPath="bannerObjectFit"
              positionPath="bannerObjectPosition"
              currentImageId={block.bannerTenantImageId}
            />
          </div>
          <p
            className="mt-3 max-w-md text-pretty text-[var(--lp-muted)]"
            style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
          >
            {locale === "bn"
              ? "হিরো ব্যানার আপলোড করলে গল্পের ছবি উপরে ও কপি প্যানেল ওভারল্যাপ হবে — এখন টেক্সট আগে দেখানো হচ্ছে।"
              : "Upload a hero banner for the full cinematic masthead — for now your headline and CTAs stay above the fold."}
          </p>
        </div>
      </header>
    );
  }

  return (
    <CinematicHero
      block={block}
      banner={banner!}
      compact={compact}
      copyPanel={copyPanel}
      reduced={reduced ?? false}
      textureBand={textureBand}
    />
  );
}

function CinematicHero({
  block,
  banner,
  compact,
  copyPanel,
  reduced,
  textureBand,
}: {
  block: HeroBlock;
  banner: string;
  compact: boolean;
  copyPanel: ReactNode;
  reduced: boolean;
  textureBand: ReactNode;
}) {
  return (
    <header className="relative bg-[var(--lp-bg)]" data-maslama-vc="hero">
      {textureBand}

      <motion.div
        className={`relative w-full overflow-hidden ${compact ? "max-h-[min(62svh,480px)]" : ""}`}
        initial={reduced ? false : { scale: 1.03 }}
        animate={reduced ? undefined : { scale: 1 }}
        transition={reduced ? undefined : { duration: 20, ease: "linear" }}
      >
        <EditableMediaSlot
          blockId={block.id}
          slot="sce.hero.masthead"
          label="Hero masthead"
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
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--lp-bg)] via-[var(--lp-bg)]/35 to-black/10"
          aria-hidden
        />
      </motion.div>

      <div className={`${sceMax} ${sceGutter} relative z-10 -mt-14 sm:-mt-20 ${sceSectionYHero}`}>
        <motion.div
          initial={reduced ? false : { y: 12 }}
          animate={reduced ? undefined : { y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          {copyPanel}
        </motion.div>
      </div>
    </header>
  );
}
