"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ShoppingBag,
  Zap,
  ShieldCheck,
  Truck,
  Wallet,
  PackageCheck,
  CircleDot,
} from "lucide-react";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  CommerceDealDiscountBadge,
  CommerceDealPriceFields,
} from "@/components/landing-builder/CommerceDealPriceFields";
import {
  AddItemButton,
  RemoveItemButton,
  RemoveSectionButton,
  RestoreSectionButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import {
  fspBadgeDelivery,
  fspBadgeDiscount,
  fspBadgeOffer,
  fspCtaOutlineOnDark,
  fspCtaPrimary,
  fspDiagonalStripe,
  fspEyebrow,
  fspH1,
  fspPriceHuge,
  fspPriceStrike,
  fspTrustChipDark,
} from "./fsp-layout";
import {
  fspCheckoutHref,
  fspDefaultHeroCta,
  fspDefaultHeroTrustChips,
  fspLeadingVar,
  fspPreferCompactLayout,
  fspResolveStringList,
  fspSectionAnchor,
  fspAnimateEntrance,
} from "./fsp-utils";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

/**
 * FSP Hero — the conversion epicenter.
 *
 * Visual recipe (mobile-first, mirrors BD viral product funnels):
 *  - Dark ember surface (#111827) with red/orange radial atmospheric glow
 *  - On mobile: product photo dominates FIRST (BD Facebook ad continuation
 *    pattern), then a tight stack of:
 *      eyebrow → headline → strike+new price → primary+secondary CTAs →
 *      trust micro-row
 *  - Floating tilted -3deg discount badge ("X% OFF") sits over the
 *    product photo — the instant SCROLL-STOP cue
 *  - Optional "X people ordering now" pulse card under the photo
 *  - Diagonal accent stripe seals the bottom — transitions to the
 *    offer-compare section
 *
 * The hero ALWAYS uses the dark surface (regardless of theme.bgStyle)
 * because the energy palette only sings against deep contrast. Tenants
 * who want a "light hero" should pick a different template.
 *
 * Pricing strategy:
 *  - `fdfDealPanel.title` carries the deal headline ("STARTING ৳1,290")
 *  - `fdfDealPanel.compareLine` carries the MRP strike ("MRP ৳2,500")
 *  - `fdfDealPanel.eyebrow` carries the % badge text ("60% OFF")
 *  - `fdfDealPanel.footer` carries the trust micro-line under CTA
 * All four come from the shared persisted hero block — no schema change.
 */
function resolveHeroBanner(block: HeroBlock, product: LandingProduct): string | null {
  const fromBlock = block.bannerUrl?.trim();
  if (fromBlock) return fromBlock;
  const fromProduct = product.images
    .map((u) => (typeof u === "string" ? u.trim() : ""))
    .find(Boolean);
  if (fromProduct) return fromProduct;
  return "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1600&q=80";
}

export function FspHero({
  block,
  product,
  checkoutAnchorId,
  locale,
  preview,
  previewViewport,
}: {
  block: HeroBlock;
  product: LandingProduct;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const animate = fspAnimateEntrance(preview, reduced, previewViewport);
  const compact = fspPreferCompactLayout(previewViewport);
  const leading = fspLeadingVar(locale);
  const defaults = fspDefaultHeroCta(locale);
  const editing = Boolean(useEditController());
  const href = fspCheckoutHref(checkoutAnchorId);
  const ctaLabel = block.ctaLabel?.trim() || defaults.primary;
  const secondaryLabel = block.secondaryCtaLabel?.trim() || defaults.secondary;
  const banner = resolveHeroBanner(block, product);
  const spotlightSrc = block.imageSectionUrl?.trim() || null;
  const showSpotlight =
    block.imageSectionEnabled !== false &&
    ((block.imageSectionEnabled === true && Boolean(spotlightSrc)) ||
      (editing &&
        (block.imageSectionEnabled === true || block.imageSectionEnabled === undefined)));

  const dp = block.fdfDealPanel;
  const showDealPanel = block.dealPanelHidden !== true;
  const showBanner = block.bannerHidden !== true;
  const dealEyebrowDefault = locale === "bn" ? "৬০% ছাড়" : "60% OFF";
  const dealTitleDefault = locale === "bn" ? "শুরু মাত্র ৳ ১,২৯০" : "Starting at ৳ 1,290";
  const dealCompareDefault = locale === "bn" ? "MRP ৳ ২,৫০০" : "MRP ৳ 2,500";
  const dealFooterDefault =
    locale === "bn"
      ? "ক্যাশ অন ডেলিভারি · ২৪ ঘণ্টায় কনফার্ম · ৭ দিন রিটার্ন"
      : "Cash on delivery · confirm in 24h · 7-day returns";
  const discountLabel =
    dp?.eyebrow?.trim() || dealEyebrowDefault;
  const dealTitle = dp?.title?.trim() || dealTitleDefault;
  const dealCompare = dp?.compareLine?.trim() || dealCompareDefault;
  const dealFooter = dp?.footer?.trim() || dealFooterDefault;

  const stretchH = block.blockLayout?.minHeight;
  const bannerStyle = stretchH ? { height: `${stretchH}px` } : undefined;
  const bannerSlotClass = stretchH
    ? "w-full h-full !aspect-auto !max-h-none"
    : "w-full";

  const trustChipDefaults = fspDefaultHeroTrustChips(locale);
  const trustChips = fspResolveStringList(block.trustChips, trustChipDefaults, editing);
  const trustIcons = [Wallet, Truck, ShieldCheck, PackageCheck] as const;

  const megaOfferDefault = locale === "bn" ? "মেগা অফার" : "Mega offer";
  const freeDeliveryDefault = locale === "bn" ? "ফ্রি ডেলিভারি" : "Free delivery";
  const pulseDefault =
    locale === "bn" ? "১২৪ জন এখন অর্ডার করছেন" : "124 people ordering now";
  const ordersStampDefault =
    locale === "bn" ? "১২,৪৮০+ অর্ডার" : "12,480+ orders";

  const copyColumn = (
    <div className="min-w-0 w-full">
      <motion.p
        className={fspEyebrow}
        style={{ lineHeight: leading }}
        initial={animate ? { opacity: 0, y: -8 } : false}
        animate={animate ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <Zap className="h-3 w-3" aria-hidden />
        <EditableText
          as="span"
          blockId={block.id}
          path="eyebrow"
          value={block.eyebrow}
          hideWhenEmpty
          placeholder="Eyebrow"
          ariaLabel="Hero eyebrow"
        />
      </motion.p>

      <motion.div
        className={`${fspH1} mt-5 text-white`}
        style={{
          fontSize: compact
            ? "clamp(2rem, 7vw, 2.65rem)"
            : "clamp(2.2rem, 4.8vw, 3.5rem)",
          lineHeight: locale === "bn" ? 1.15 : 1.04,
          maxWidth: compact ? "20ch" : "18ch",
        }}
        initial={animate ? { opacity: 0, y: 14 } : false}
        animate={animate ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.05 }}
      >
        <EditableText
          as="h1"
          blockId={block.id}
          path="heading"
          value={block.heading}
          placeholder="Hero heading"
          ariaLabel="Hero heading"
        />
      </motion.div>

      <motion.div
        className="mt-4 max-w-prose text-white/82"
        style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
        initial={animate ? { opacity: 0, y: 10 } : false}
        animate={animate ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.12 }}
      >
        <EditableText
          as="p"
          blockId={block.id}
          path="sub"
          value={block.sub}
          hideWhenEmpty
          multiline
          placeholder="Supporting text"
          ariaLabel="Hero supporting text"
        />
      </motion.div>

      {/* Price block — dominant numeric hierarchy (hide via dealPanelHidden) */}
      {showDealPanel ? (
        <motion.div
          className="relative mt-7 flex flex-wrap items-end gap-x-4 gap-y-1"
          initial={animate ? { opacity: 0, y: 10 } : false}
          animate={animate ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.18 }}
        >
          <RemoveSectionButton
            blockId={block.id}
            hiddenPath="dealPanelHidden"
            title="Remove price block"
            className="absolute -left-1 top-0 z-[10] inline-flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow-md transition hover:bg-red-700"
          />
          <CommerceDealPriceFields
            product={product}
            locale={locale}
            blockId={block.id}
            titleStyle="starting"
            dealTitle={dealTitle}
            dealCompare={dealCompare}
            titleClassName={`${fspPriceHuge} text-[#FACC15]`}
            compareClassName={`${fspPriceStrike} mb-1 text-white/65`}
            titlePlaceholder={dealTitleDefault}
            comparePlaceholder={dealCompareDefault}
          />
          <span className={fspBadgeOffer}>
            <CommerceDealDiscountBadge
              product={product}
              locale={locale}
              blockId={block.id}
              fallback={discountLabel}
            />
          </span>
        </motion.div>
      ) : editing ? (
        <div className="mt-7 flex justify-start">
          <RestoreSectionButton
            blockId={block.id}
            hiddenPath="dealPanelHidden"
            label={locale === "bn" ? "মূল্য ব্লক যোগ করুন" : "Add price block"}
          />
        </div>
      ) : null}

      <motion.div
        className="mt-7 flex w-full flex-col gap-3 sm:max-w-xl sm:flex-row sm:items-center"
        initial={animate ? { opacity: 0, y: 12 } : false}
        animate={animate ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.24 }}
      >
        <a href={href} className={fspCtaPrimary}>
          <ShoppingBag className="h-4 w-4" aria-hidden />
          <EditableText
            as="span"
            blockId={block.id}
            path="ctaLabel"
            value={ctaLabel}
            placeholder={defaults.primary}
            ariaLabel="Hero primary button label"
          />
          <span
            aria-hidden
            className="ml-1 inline-block transition-transform group-hover:translate-x-0.5"
          >
            →
          </span>
        </a>
        <a href={fspSectionAnchor.rail} className={fspCtaOutlineOnDark}>
          <EditableText
            as="span"
            blockId={block.id}
            path="secondaryCtaLabel"
            value={secondaryLabel}
            placeholder={defaults.secondary}
            ariaLabel="Hero secondary link label"
          />
        </a>
      </motion.div>

      {showDealPanel ? (
        <motion.p
          className="mt-5 text-[12px] font-semibold leading-snug text-white/72"
          initial={animate ? { opacity: 0 } : false}
          animate={animate ? { opacity: 1 } : undefined}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.32 }}
        >
          <ShieldCheck
            className="-mt-0.5 mr-1.5 inline-block h-4 w-4 text-[#FACC15]"
            aria-hidden
          />
          <EditableText
            as="span"
            blockId={block.id}
            path="fdfDealPanel.footer"
            value={dealFooter}
            placeholder={dealFooterDefault}
            ariaLabel="Deal panel footer"
          />
        </motion.p>
      ) : null}

      <motion.ul
        className="mt-5 flex flex-wrap gap-2"
        aria-label={locale === "bn" ? "ট্রাস্ট ব্যাজ" : "Trust badges"}
        initial={animate ? { opacity: 0, y: 10 } : false}
        animate={animate ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.36 }}
      >
        {trustChips.map(({ value, pathIndex }) => {
          const Icon = trustIcons[pathIndex % trustIcons.length] ?? Wallet;
          return (
            <li key={pathIndex} className={`${fspTrustChipDark} relative`}>
              <RemoveItemButton
                blockId={block.id}
                arrayPath="trustChips"
                index={pathIndex}
                variant="chip"
              />
              <Icon className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden />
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
      </motion.ul>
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

  const productColumn = (
    <motion.div
      className="relative w-full min-w-0"
      initial={animate ? { opacity: 0, scale: 0.96 } : false}
      animate={animate ? { opacity: 1, scale: 1 } : undefined}
      transition={animate ? { duration: 0.7, ease: "easeOut" } : undefined}
    >
      {showBanner ? (
        <>
      {/* Floating tilted discount badge — top-right */}
      {showDealPanel ? (
        <motion.div
          className={`${fspBadgeDiscount} absolute -right-2 top-3 z-30 rotate-[-6deg] sm:-right-4 sm:top-5`}
          initial={animate ? { opacity: 0, scale: 0.6, rotate: 12 } : false}
          animate={animate ? { opacity: 1, scale: 1, rotate: -6 } : undefined}
          transition={{ duration: 0.55, ease: "easeOut", delay: 0.4 }}
        >
          <span className="text-[10px] tracking-[0.18em]">
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionLabel"
              value={block.sectionLabel?.trim() || megaOfferDefault}
              placeholder={megaOfferDefault}
              ariaLabel="Mega offer badge"
            />
          </span>
          <span className="font-display text-[clamp(1.6rem,5vw,2.4rem)] leading-none">
            <CommerceDealDiscountBadge
              product={product}
              locale={locale}
              blockId={block.id}
              fallback={discountLabel}
            />
          </span>
        </motion.div>
      ) : null}

      {/* "Free delivery" pill — top-left */}
      <span
        className={`${fspBadgeDelivery} absolute -left-1.5 top-3 z-20 sm:-left-3 sm:top-5`}
      >
        <Truck className="h-3 w-3" aria-hidden />
        <EditableText
          as="span"
          blockId={block.id}
          path="sectionEyebrow"
          value={block.sectionEyebrow?.trim() || freeDeliveryDefault}
          placeholder={freeDeliveryDefault}
          ariaLabel="Free delivery badge"
        />
      </span>

      <div className="relative" style={bannerStyle} data-lp-hero-banner>
        <RemoveSectionButton
          blockId={block.id}
          hiddenPath="bannerHidden"
          title="Remove hero image"
          className="absolute right-2 top-2 z-40"
        />
        <EditableMediaSlot
          blockId={block.id}
          slot="fsp.hero.product"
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

        {showSpotlight ? (
          <div className="absolute -left-2 top-1/2 z-20 w-[28%] -translate-y-1/2 sm:-left-4 sm:w-[32%]">
            <RemoveSectionButton
              blockId={block.id}
              hiddenPath="imageSectionEnabled"
              hideValue={false}
              title="Remove spotlight image"
              className="absolute -left-1 -top-1 z-30"
            />
            <EditableMediaSlot
              blockId={block.id}
              slot="fsp.hero.spotlight"
              label="Spotlight tile"
              src={spotlightSrc}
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
        ) : editing ? (
          <div className="absolute -left-2 top-1/2 z-20 w-[28%] -translate-y-1/2 sm:-left-4 sm:w-[32%]">
            <RestoreSectionButton
              blockId={block.id}
              hiddenPath="imageSectionEnabled"
              restoreValue={true}
              label={locale === "bn" ? "স্পটলাইট ইমেজ যোগ করুন" : "Add spotlight image"}
              className="w-full rounded-lg border border-dashed border-emerald-400 bg-white/90 px-2 py-3 text-center text-[10px] font-semibold text-emerald-700 shadow-sm hover:bg-emerald-50"
            />
          </div>
        ) : null}

        {/* Saturated red glow under the product photo — energy ground */}
        <div
          className="pointer-events-none absolute -bottom-6 left-4 right-4 -z-10 h-20 rounded-full bg-[radial-gradient(ellipse_60%_70%_at_50%_50%,rgba(239,68,68,0.65),transparent_70%)] blur-3xl sm:left-12 sm:right-12"
          aria-hidden
        />
      </div>

      {/* Live order pulse — bottom-left chip */}
      <motion.div
        className="absolute -bottom-4 left-3 z-30 flex items-center gap-2 rounded-2xl bg-[#FACC15] px-3.5 py-2 shadow-[0_18px_38px_-14px_rgba(250,204,21,0.6),0_4px_10px_-3px_rgba(15,23,42,0.32)] ring-1 ring-inset ring-[#0F172A]/15 sm:-bottom-5 sm:left-5"
        initial={animate ? { opacity: 0, y: 12 } : false}
        animate={animate ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.6, ease: "easeOut", delay: 0.5 }}
      >
        <span className="relative flex h-2.5 w-2.5">
          <span
            className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EF4444] opacity-75"
            aria-hidden
          />
          <span
            className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#EF4444]"
            aria-hidden
          />
        </span>
        <span className="font-display text-[11.5px] font-extrabold uppercase tracking-[0.1em] text-[#0F172A]">
          <EditableText
            as="span"
            blockId={block.id}
            path="imageCaption"
            value={block.imageCaption?.trim() || pulseDefault}
            placeholder={pulseDefault}
            ariaLabel="Order pulse label"
          />
        </span>
      </motion.div>

      {/* "Verified buyers" stamp — bottom-right */}
      <span className="absolute -bottom-4 right-3 z-30 inline-flex items-center gap-1.5 rounded-md bg-[#0F172A] px-2.5 py-1.5 font-display text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#FACC15] shadow-[0_14px_28px_-12px_rgba(15,23,42,0.55)] sm:-bottom-5 sm:right-6">
        <CircleDot className="h-3 w-3 text-[#FACC15]" aria-hidden />
        <EditableText
          as="span"
          blockId={block.id}
          path="stickySubline"
          value={block.stickySubline?.trim() || ordersStampDefault}
          placeholder={ordersStampDefault}
          ariaLabel="Orders stamp"
        />
      </span>
        </>
      ) : editing ? (
        <RestoreSectionButton
          blockId={block.id}
          hiddenPath="bannerHidden"
          label={locale === "bn" ? "হিরো ইমেজ ফিরিয়ে আনুন" : "Restore hero image"}
        />
      ) : null}
    </motion.div>
  );

  return (
    <header
      id="lp-hero"
      className="relative isolate overflow-hidden bg-[#111827] text-white"
      data-maslama-vc="hero"
    >
      {/* Layered ember atmosphere — saturated red + orange bloom */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_45%_at_85%_15%,rgba(239,68,68,0.32),transparent_60%),radial-gradient(ellipse_60%_55%_at_15%_85%,rgba(249,115,22,0.26),transparent_70%)]"
        aria-hidden
      />
      {/* Subtle accent rule at the top */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-[#FACC15]/50 to-transparent"
        aria-hidden
      />

      <div className="mx-auto w-full max-w-[78rem] min-w-0 px-4 pb-16 pt-10 sm:px-6 sm:pb-20 sm:pt-14 lg:px-8 lg:pb-24 lg:pt-16">
        <div
          className={
            compact
              ? "flex flex-col gap-14"
              : "grid items-center gap-12 lg:grid-cols-12 lg:gap-14"
          }
        >
          {/* MOBILE: product image first (BD ad continuation) — desktop: copy left, product right */}
          <div
            className={
              compact
                ? "min-w-0 order-2"
                : `min-w-0 order-1 lg:order-1 ${
                    showBanner || editing ? "lg:col-span-7" : "lg:col-span-12"
                  }`
            }
          >
            {copyColumn}
          </div>
          {showBanner || editing ? (
            <div
              className={
                compact
                  ? "min-w-0 order-1"
                  : "min-w-0 order-2 lg:col-span-5 lg:order-2"
              }
            >
              {productColumn}
            </div>
          ) : null}
        </div>
      </div>

      {/* Diagonal stripe seals the hero — transition to offer-compare */}
      <div className={fspDiagonalStripe} aria-hidden />
    </header>
  );
}
