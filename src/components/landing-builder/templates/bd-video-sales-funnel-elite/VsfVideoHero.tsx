"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ShoppingBag,
  ShieldCheck,
  Truck,
  Wallet,
  BadgeCheck,
  Sparkles,
} from "lucide-react";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  CommerceDealDiscountBadge,
  CommerceDealPriceFields,
} from "@/components/landing-builder/CommerceDealPriceFields";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { VsfHeroMedia } from "./VsfHeroMedia";
import {
  vsfBadgeOffer,
  vsfBadgeTrending,
  vsfCtaOutlineOnDark,
  vsfCtaPrimary,
  vsfEyebrow,
  vsfGutter,
  vsfH1,
  vsfPriceHuge,
  vsfPriceStrike,
  vsfTrustChipDark,
} from "./vsf-layout";
import {
  vsfCheckoutHref,
  vsfDefaultHeroCta,
  vsfDefaultHeroTrustChips,
  vsfLeadingVar,
  vsfPreferCompactLayout,
  vsfResolveStringList,
  vsfSectionAnchor,
} from "./vsf-utils";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

export function VsfVideoHero({
  block,
  product,
  checkoutAnchorId,
  locale,
  previewViewport,
}: {
  block: HeroBlock;
  product: LandingProduct;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const editing = Boolean(useEditController());
  const compact = vsfPreferCompactLayout(previewViewport);
  const leading = vsfLeadingVar(locale);
  const defaults = vsfDefaultHeroCta(locale);
  const href = vsfCheckoutHref(checkoutAnchorId);
  const ctaLabel = block.ctaLabel?.trim() || defaults.primary;
  const secondaryLabel = block.secondaryCtaLabel?.trim() || defaults.secondary;
  const banner = block.bannerUrl?.trim() || null;
  const playLabel =
    locale === "bn" ? "ভিডিও চালু করুন" : "Play product video";
  const trendingDefault = locale === "bn" ? "ট্রেন্ডিং" : "Trending";

  const dp = block.fdfDealPanel;
  const showDealPanel = block.dealPanelHidden !== true;
  const dealTitle =
    dp?.title?.trim() ||
    (locale === "bn" ? "মাত্র ৳ ১,১৯০" : "Only ৳ 1,190");
  const dealCompare =
    dp?.compareLine?.trim() || (locale === "bn" ? "MRP ৳ ২,৯৯০" : "MRP ৳ 2,990");
  const discountLabel =
    dp?.eyebrow?.trim() || (locale === "bn" ? "৬০% ছাড়" : "60% off");
  const dealFooter =
    dp?.footer?.trim() ||
    (locale === "bn"
      ? "ক্যাশ অন ডেলিভারি · ২৪ ঘণ্টায় কনফার্ম · ৭ দিন রিটার্ন"
      : "Cash on delivery · confirm in 24h · 7-day returns");

  const trustChipDefaults = vsfDefaultHeroTrustChips(locale);
  const trustChips = vsfResolveStringList(block.trustChips, trustChipDefaults, editing);
  const trustIcons = [Wallet, Truck, BadgeCheck, ShieldCheck] as const;

  const mediaBlock = (
    <div className="relative min-w-0">
      <span
        className={`${vsfBadgeTrending} absolute -left-1 top-4 z-30 sm:-left-3`}
      >
        <Sparkles className="h-3 w-3" aria-hidden />
        <EditableText
          as="span"
          blockId={block.id}
          path="sectionLabel"
          value={block.sectionLabel?.trim() || trendingDefault}
          placeholder={trendingDefault}
          ariaLabel="Trending badge"
        />
      </span>
      {showDealPanel ? (
        <span
          className={`${vsfBadgeOffer} absolute -right-2 top-6 z-30 rotate-3 sm:-right-4`}
        >
          <CommerceDealDiscountBadge
            product={product}
            locale={locale}
            blockId={block.id}
            fallback={discountLabel}
          />
        </span>
      ) : null}
      <VsfHeroMedia
        blockId={block.id}
        bannerUrl={banner}
        bannerTenantImageId={block.bannerTenantImageId}
        videoEnabled={block.videoEnabled}
        videoUrl={block.videoUrl}
        priority
        objectFit={block.bannerObjectFit}
        objectPosition={block.bannerObjectPosition}
        compact={compact}
        playLabel={playLabel}
        stretchH={block.blockLayout?.minHeight}
      />
      <motion.a
        href={href}
        className={`${vsfCtaPrimary} absolute -bottom-5 left-4 right-4 z-40 sm:left-6 sm:right-6`}
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={reduced ? undefined : { opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.45 }}
      >
        <ShoppingBag className="h-4 w-4" aria-hidden />
        <EditableText
          as="span"
          blockId={block.id}
          path="ctaLabel"
          value={ctaLabel}
          placeholder="Primary CTA"
          ariaLabel="Hero primary button label"
        />
      </motion.a>
    </div>
  );

  const copyBlock = (
    <div className="min-w-0 pb-8 sm:pb-0">
      {(block.eyebrow?.trim() || editing) ? (
        <EditableText
          as="p"
          blockId={block.id}
          path="eyebrow"
          value={block.eyebrow}
          hideWhenEmpty={!editing}
          placeholder="Eyebrow"
          ariaLabel="Hero eyebrow"
          className={vsfEyebrow}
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
        className={`${vsfH1} mt-4 text-white`}
        style={{
          fontSize: compact
            ? "clamp(1.85rem, 6.5vw, 2.5rem)"
            : "clamp(2rem, 4.2vw, 3.2rem)",
          lineHeight: locale === "bn" ? 1.18 : 1.06,
        }}
      />
      {(block.sub?.trim() || editing) ? (
        <EditableText
          as="p"
          blockId={block.id}
          path="sub"
          value={block.sub}
          hideWhenEmpty={!editing}
          multiline
          placeholder="Supporting text"
          ariaLabel="Hero supporting text"
          className="mt-4 max-w-prose text-white/80"
          style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
        />
      ) : null}
      {showDealPanel ? (
        <div className="mt-6 flex flex-wrap items-end gap-3">
          <CommerceDealPriceFields
            product={product}
            locale={locale}
            blockId={block.id}
            dealTitle={dealTitle}
            dealCompare={dealCompare}
            titleClassName={`${vsfPriceHuge} text-[#FACC15]`}
            compareClassName={`${vsfPriceStrike} mb-1 text-white/60`}
          />
        </div>
      ) : null}
      {!compact ? (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href={href} className={vsfCtaPrimary}>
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
          <a href={vsfSectionAnchor.demo} className={vsfCtaOutlineOnDark}>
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
      ) : (
        <a
          href={vsfSectionAnchor.demo}
          className={`${vsfCtaOutlineOnDark} mt-5`}
        >
          <EditableText
            as="span"
            blockId={block.id}
            path="secondaryCtaLabel"
            value={secondaryLabel}
            placeholder="Secondary CTA"
            ariaLabel="Hero secondary button label"
          />
        </a>
      )}
      {showDealPanel ? (
        <EditableText
          as="p"
          blockId={block.id}
          path="fdfDealPanel.footer"
          value={dealFooter}
          placeholder="Deal footer"
          ariaLabel="Deal footer"
          className="mt-4 text-[12px] font-semibold text-white/70"
        />
      ) : null}
      <ul className="mt-4 flex flex-wrap gap-2">
        {trustChips.map(({ value, pathIndex }) => {
          const Icon = trustIcons[pathIndex % trustIcons.length] ?? Wallet;
          return (
            <li key={pathIndex} className={`${vsfTrustChipDark} relative`}>
              <RemoveItemButton
                blockId={block.id}
                arrayPath="trustChips"
                index={pathIndex}
                variant="chip"
              />
              <Icon className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden />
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
    </div>
  );

  return (
    <header
      id="lp-hero"
      className="relative isolate overflow-hidden bg-[#111827] pb-20 pt-8 text-white sm:pb-16 sm:pt-12"
      data-maslama-vc="hero"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(56,189,248,0.2),transparent_55%),radial-gradient(ellipse_55%_45%_at_100%_80%,rgba(249,115,22,0.18),transparent_60%)]"
        aria-hidden
      />
      <div className={`${vsfGutter} mx-auto max-w-[78rem]`}>
        <div
          className={
            compact
              ? "flex flex-col gap-10"
              : "grid items-center gap-10 lg:grid-cols-12 lg:gap-12"
          }
        >
          <div className={compact ? "order-1" : "lg:col-span-6 lg:order-2"}>
            {mediaBlock}
          </div>
          <div className={compact ? "order-2" : "lg:col-span-6 lg:order-1"}>
            {copyBlock}
          </div>
        </div>
      </div>
    </header>
  );
}
