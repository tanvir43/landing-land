"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  BadgeCheck,
  HandHeart,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wallet,
} from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import {
  tbsBrandBadge,
  tbsCtaPrimary,
  tbsCtaSecondary,
  tbsEyebrow,
  tbsGutter,
  tbsH1,
  tbsMax,
  tbsPremiumBadge,
  tbsTrustChip,
} from "./tbs-layout";
import {
  tbsCheckoutHref,
  tbsDefaultHeroCta,
  tbsDefaultHeroTrustChips,
  tbsLeadingVar,
  tbsPreferCompactLayout,
  tbsResolveStringList,
  tbsSectionAnchor,
} from "./tbs-utils";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

export function TbsBrandHero({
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
  const editing = Boolean(useEditController());
  const compact = tbsPreferCompactLayout(previewViewport);
  const leading = tbsLeadingVar(locale);
  const defaults = tbsDefaultHeroCta(locale);
  const primaryHref = tbsCheckoutHref(checkoutAnchorId);
  const ctaLabel = block.ctaLabel?.trim() || defaults.primary;
  const secondaryLabel = block.secondaryCtaLabel?.trim() || defaults.secondary;
  const banner = block.bannerUrl?.trim() || null;

  const stretchH = block.blockLayout?.minHeight;
  const bannerStyle = stretchH ? { height: `${stretchH}px` } : undefined;
  const bannerSlotClass = stretchH
    ? "w-full h-full !aspect-auto !max-h-none"
    : "w-full";

  const trustChipDefaults = tbsDefaultHeroTrustChips(locale);
  const trustChips = tbsResolveStringList(block.trustChips, trustChipDefaults, editing);
  const trustIcons = [BadgeCheck, Wallet, Truck, Heart] as const;

  const brandBadgeDefault = locale === "bn" ? "বিশ্বস্ত ব্র্যান্ড" : "Trusted brand";
  const craftBadgeDefault = locale === "bn" ? "হাতে তৈরি" : "Handcrafted";
  const packagingNoteDefault =
    locale === "bn"
      ? "প্রতিটি প্যাকেজে ব্যাচ নম্বর · মান যাচাই · স্বচ্ছ প্যাকেজিং"
      : "Batch number · quality checked · transparent packaging on every pack";
  const codNoteDefault =
    locale === "bn"
      ? "অর্ডার কনফার্ম হলে ডেলিভারি — কোনো অগ্রিম পেমেন্ট নয়।"
      : "Delivery after confirmation — no advance payment required.";

  const productColumn = (
    <motion.div
      className="relative w-full min-w-0"
      initial={reduced ? false : { opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.65, ease: "easeOut" }}
    >
      <span className={`${tbsBrandBadge} absolute -left-2 top-4 z-20 -rotate-1 sm:-left-3`}>
        <ShieldCheck className="h-3 w-3" aria-hidden />
        <EditableText
          as="span"
          blockId={block.id}
          path="sectionLabel"
          value={block.sectionLabel?.trim() || brandBadgeDefault}
          placeholder={brandBadgeDefault}
          ariaLabel="Trusted brand badge"
        />
      </span>
      <span className={`${tbsPremiumBadge} absolute -right-2 top-4 z-20 rotate-2 sm:-right-3`}>
        <HandHeart className="h-3 w-3" aria-hidden />
        <EditableText
          as="span"
          blockId={block.id}
          path="sectionEyebrow"
          value={block.sectionEyebrow?.trim() || craftBadgeDefault}
          placeholder={craftBadgeDefault}
          ariaLabel="Handcrafted badge"
        />
      </span>
      <div className="relative" style={bannerStyle} data-lp-hero-banner>
        <EditableMediaSlot
          blockId={block.id}
          slot="tbs.hero.product"
          label="Hero product image"
          src={banner}
          alt=""
          priority
          className={bannerSlotClass}
          wrapperClassName={stretchH ? "h-full" : undefined}
          objectFit={block.bannerObjectFit ?? "cover"}
          objectPosition={block.bannerObjectPosition}
          urlPath="bannerUrl"
          imageIdPath="bannerTenantImageId"
          fitPath="bannerObjectFit"
          positionPath="bannerObjectPosition"
          currentImageId={block.bannerTenantImageId}
        />
        <div
          className="pointer-events-none absolute -bottom-5 left-10 right-10 h-14 rounded-full bg-[color-mix(in_srgb,#F59E0B_25%,transparent)] blur-2xl"
          aria-hidden
        />
      </div>
      <div className="absolute -bottom-3 left-4 right-4 z-10 rounded-2xl border border-[color-mix(in_srgb,#166534_14%,#E7E5E4)] bg-white/95 px-4 py-2.5 shadow-[0_16px_36px_-18px_rgba(22,101,52,0.22)] backdrop-blur-sm sm:left-6 sm:right-6">
        <p className="text-center text-[11.5px] font-semibold text-[#57534E]">
          <EditableText
            as="span"
            blockId={block.id}
            path="bannerCaption"
            value={block.bannerCaption?.trim() || packagingNoteDefault}
            placeholder={packagingNoteDefault}
            ariaLabel="Hero packaging note"
          />
        </p>
      </div>
    </motion.div>
  );

  const copyColumn = (
    <motion.div
      className="min-w-0 w-full"
      initial={reduced ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    >
      {(block.eyebrow?.trim() || editing) ? (
        <p className={tbsEyebrow}>
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#F59E0B]" aria-hidden />
          <EditableText
            as="span"
            blockId={block.id}
            path="eyebrow"
            value={block.eyebrow}
            hideWhenEmpty={!editing}
            placeholder="Eyebrow"
            ariaLabel="Hero eyebrow"
          />
        </p>
      ) : null}
      <EditableText
        as="h1"
        blockId={block.id}
        path="heading"
        value={block.heading}
        placeholder="Hero heading"
        ariaLabel="Hero heading"
        className={`${tbsH1} mt-5`}
        style={{
          fontSize: compact
            ? "clamp(1.9rem, 6.4vw, 2.55rem)"
            : "clamp(2.05rem, 4.4vw, 3.15rem)",
          lineHeight: locale === "bn" ? 1.2 : 1.08,
          maxWidth: compact ? "21ch" : "17ch",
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
        className="mt-5 max-w-prose text-[#57534E]"
        style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
      />
      <div className="mt-8 flex w-full flex-col gap-3 sm:max-w-md sm:flex-row">
        <a href={primaryHref} className={tbsCtaPrimary}>
          <ShoppingBag className="h-4 w-4" aria-hidden />
          <EditableText
            as="span"
            blockId={block.id}
            path="ctaLabel"
            value={ctaLabel}
            placeholder="Primary CTA"
            ariaLabel="Hero primary button label"
          />
        </a>
        <a href={tbsSectionAnchor.story} className={tbsCtaSecondary}>
          <EditableText
            as="span"
            blockId={block.id}
            path="secondaryCtaLabel"
            value={secondaryLabel}
            placeholder="Secondary CTA"
            ariaLabel="Hero secondary button label"
          />
        </a>
      </div>
      <ul
        className="mt-7 flex flex-wrap gap-2"
        aria-label={locale === "bn" ? "বিশ্বাস ব্যাজ" : "Trust badges"}
      >
        {trustChips.map(({ value, pathIndex }) => {
          const Icon = trustIcons[pathIndex % trustIcons.length] ?? BadgeCheck;
          return (
            <li key={pathIndex} className={`${tbsTrustChip} relative`}>
              <RemoveItemButton
                blockId={block.id}
                arrayPath="trustChips"
                index={pathIndex}
                variant="chip"
              />
              <Icon className="h-3.5 w-3.5 text-[#166534]" aria-hidden />
              <EditableText
                as="span"
                blockId={block.id}
                path={`trustChips.${pathIndex}`}
                value={value}
                placeholder="Trust badge"
                ariaLabel={`Hero trust badge ${pathIndex + 1}`}
                removable={false}
              />
            </li>
          );
        })}
      </ul>
      {editing ? (
        <AddItemButton
          blockId={block.id}
          arrayPath="trustChips"
          item="Trust badge"
          label="Add trust badge"
        />
      ) : null}
      <p className="mt-5 flex items-center gap-2 text-[12px] font-medium text-[#78716C]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#166534]" aria-hidden />
        <EditableText
          as="span"
          blockId={block.id}
          path="imageCaption"
          value={block.imageCaption?.trim() || codNoteDefault}
          placeholder={codNoteDefault}
          ariaLabel="Hero COD note"
        />
      </p>
    </motion.div>
  );

  return (
    <header
      className="relative isolate overflow-hidden bg-[var(--lp-bg,#FEFCE8)]"
      data-maslama-vc="hero"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_92%_18%,color-mix(in_srgb,#F59E0B_16%,transparent),transparent_58%),radial-gradient(ellipse_65%_60%_at_8%_88%,color-mix(in_srgb,#166534_14%,transparent),transparent_62%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-[#F59E0B]/35 to-transparent"
        aria-hidden
      />
      <div className={`${tbsMax} ${tbsGutter} pb-14 pt-8 sm:pb-20 sm:pt-12`}>
        <div
          className={
            compact
              ? "flex flex-col gap-10"
              : "grid items-center gap-12 lg:grid-cols-12 lg:gap-14"
          }
        >
          {/* Mobile: story copy first (human intro). Desktop: copy left, product right. */}
          <div className={compact ? "order-2" : "lg:col-span-5 lg:order-2"}>
            {productColumn}
          </div>
          <div className={compact ? "order-1" : "lg:col-span-7 lg:order-1"}>
            {copyColumn}
          </div>
        </div>
      </div>
    </header>
  );
}
