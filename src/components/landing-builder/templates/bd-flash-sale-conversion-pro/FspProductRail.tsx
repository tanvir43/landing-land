"use client";

import { useRef, type MouseEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Check,
  Flame,
  Gift,
  ShoppingBag,
  Truck,
  Zap,
} from "lucide-react";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  hasNonEmptyTextSelection,
  isInlineEditableTarget,
} from "@/components/landing-builder/edit/editable-link-guard";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import { FspSectionShell } from "./FspSectionShell";
import {
  fspBadgeNew,
  fspCard,
  fspCardFeatured,
  fspChapter,
  fspCtaOrder,
  fspCtaPrimary,
  fspH2,
  fspPriceCompact,
  fspPriceStrike,
  fspRailCardW,
  fspSavingsRibbonLight,
} from "./fsp-layout";
import {
  fspCheckoutHref,
  fspCleanPackTitle,
  fspExtractFeatureLines,
  fspIsFeaturedPack,
  fspAnimateEntrance,
  fspLeadingVar,
  fspMostPopularLabel,
  fspPackDisplayPricing,
  fspParsePriceNumber,
  fspSavingsLine,
  fspScrollToCheckout,
  fspSectionEyebrow,
} from "./fsp-utils";
import {
  packBlockItemAt,
  packDisplayIndices,
  packDisplayTitle,
  productDrivesPackVariants,
} from "@/lib/pack-variant-sync";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

/**
 * FSP Product Showcase Rail — high-energy swipeable card rail.
 *
 * Mobile: horizontal snap scroll with peeking next-card (BD F-commerce
 * pack-comparison interaction signature). Cards stay portrait so the
 * product photo dominates BEFORE the price; price wins the lower half
 * with strike-through + bright deal callout.
 *
 * Desktop: 3-up grid where the featured "Hot deal" card lifts visibly
 * with yellow ribbon, red glow, and the primary CTA (red); non-featured
 * cards keep the orange order CTA so primary always dominates.
 *
 * Pack body convention:
 *   line 1 → short detail / units
 *   line 2 → deal price (carries ৳ / $)
 *   line 3 → MRP / Save line (auto-computed if missing)
 *   lines starting with • / - / ✓ → feature bullets
 */
/** Normal wrapping inside editor preview panes (parent uses `break-words`). */
const fspPackCopy =
  "[overflow-wrap:normal] [word-break:normal]";

export function FspProductRail({
  block,
  product,
  locale,
  checkoutAnchorId,
  onPackOrder,
  preview,
  previewViewport,
}: {
  block: Block;
  product: LandingProduct;
  locale: LandingThemeLocale;
  checkoutAnchorId: string | null;
  onPackOrder?: (index: number) => void;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const editing = Boolean(useEditController());
  const animate = fspAnimateEntrance(preview, reduced, previewViewport);
  const leading = fspLeadingVar(locale);
  const forceRail = previewViewport === "mobile";
  const forceGrid = previewViewport === "desktop";
  const items = block.items;
  const packRows = packDisplayIndices(product, items);
  if (packRows.length === 0) return null;

  const href = fspCheckoutHref(checkoutAnchorId);
  const popularLabel = block.badgeLabel?.trim() || fspMostPopularLabel(locale);
  const ctaLabel = block.ctaLabel?.trim() || (locale === "bn" ? "এই ডিল নিন" : "Grab this deal");
  const swipeHintDefault =
    locale === "bn" ? "স্ক্রল করে অন্য ডিল দেখুন →" : "Scroll for more deals →";
  const swipeHint = block.sectionLabel?.trim() || swipeHintDefault;
  const newBadgeDefault = locale === "bn" ? "নতুন" : "New";
  const freeDeliveryDefault =
    locale === "bn" ? "ফ্রি ডেলিভারি ইনক্লুডেড" : "Free delivery included";
  const expressDeliveryDefault = locale === "bn" ? "দ্রুত ডেলিভারি" : "Express delivery";
  const featuredFooter = block.subheading?.trim() || freeDeliveryDefault;
  const standardFooter = block.sectionEyebrow?.trim() || expressDeliveryDefault;

  return (
    <FspSectionShell tone="canvas" breath id="lp-product-rail-anchor">
      <div data-maslama-vc="product-rail">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${fspChapter} justify-center`}>
            <Flame className="h-3.5 w-3.5" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={block.sectionEyebrow?.trim() || fspSectionEyebrow(locale, "product-rail")}
              placeholder={fspSectionEyebrow(locale, "product-rail")}
              ariaLabel="Product rail section eyebrow"
            />
          </p>
          {block.heading?.trim() || editing ? (
            <EditableText
              as="h2"
              blockId={block.id}
              path="heading"
              value={block.heading}
              hideWhenEmpty={!editing}
              placeholder="Section heading"
              ariaLabel="Product rail heading"
              className={`${fspH2} mt-3 text-[#0F172A]`}
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.08 }}
            />
          ) : null}
          {block.subheading?.trim() || editing ? (
            <EditableText
              as="p"
              blockId={block.id}
              path="subheading"
              value={block.subheading}
              hideWhenEmpty={!editing}
              placeholder="Subheading"
              ariaLabel="Product rail subheading"
              className="mt-4 text-[15px] text-[#475569] sm:text-[16px]"
              style={{ lineHeight: leading }}
            />
          ) : null}
        </div>

        {/* MOBILE rail: horizontal-snap with peek; DESKTOP: 3-up grid */}
        <div
          className={
            forceGrid ? "hidden" : forceRail ? "mt-10" : "mt-10 lg:hidden"
          }
        >
          <div className="-mx-4 overflow-x-auto px-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <ul className="flex snap-x snap-mandatory gap-4 pb-4">
              {packRows.map((i) => {
                const item = packBlockItemAt(items, i, product, locale);
                return (
                <li key={i} className={`${fspRailCardW} shrink-0 snap-start`}>
                  <PackCard
                    blockId={block.id}
                    product={product}
                    items={items}
                    item={item}
                    index={i}
                    href={href}
                    checkoutAnchorId={checkoutAnchorId}
                    onPackOrder={onPackOrder}
                    ctaLabel={ctaLabel}
                    popularLabel={popularLabel}
                    newBadgeDefault={newBadgeDefault}
                    featuredFooter={featuredFooter}
                    standardFooter={standardFooter}
                    freeDeliveryDefault={freeDeliveryDefault}
                    expressDeliveryDefault={expressDeliveryDefault}
                    locale={locale}
                    leading={leading}
                    animate={animate}
                  />
                </li>
                );
              })}
            </ul>
          </div>
          <p className="mt-2 text-center text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionLabel"
              value={swipeHint}
              placeholder={swipeHintDefault}
              ariaLabel="Scroll hint"
            />
          </p>
        </div>

        <div
          className={
            forceRail
              ? "hidden"
              : forceGrid
                ? "mt-12 grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8"
                : "mt-12 hidden gap-6 lg:grid lg:grid-cols-3 lg:items-stretch lg:gap-8"
          }
        >
          {packRows.map((i) => {
            const item = packBlockItemAt(items, i, product, locale);
            return (
            <PackCard
              key={i}
              blockId={block.id}
              product={product}
              items={items}
              item={item}
              index={i}
              href={href}
              checkoutAnchorId={checkoutAnchorId}
              onPackOrder={onPackOrder}
              ctaLabel={ctaLabel}
              popularLabel={popularLabel}
              newBadgeDefault={newBadgeDefault}
              featuredFooter={featuredFooter}
              standardFooter={standardFooter}
              freeDeliveryDefault={freeDeliveryDefault}
              expressDeliveryDefault={expressDeliveryDefault}
              locale={locale}
              leading={leading}
              animate={animate}
            />
            );
          })}
        </div>

        {productDrivesPackVariants(product) ? null : (
        <div className="mt-8 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ title: "New deal pack", body: "Details\n৳0\n• Benefit" }}
            label="Add pack"
          />
        </div>
        )}
      </div>
    </FspSectionShell>
  );
}

function PackCard({
  blockId,
  product,
  items,
  item,
  index,
  href,
  checkoutAnchorId,
  onPackOrder,
  ctaLabel,
  popularLabel,
  newBadgeDefault,
  featuredFooter,
  standardFooter,
  freeDeliveryDefault,
  expressDeliveryDefault,
  locale,
  leading,
  animate,
}: {
  blockId: string;
  product: LandingProduct;
  items: Block["items"];
  item: Block["items"][number];
  index: number;
  href: string;
  checkoutAnchorId: string | null;
  onPackOrder?: (index: number) => void;
  ctaLabel: string;
  popularLabel: string;
  newBadgeDefault: string;
  featuredFooter: string;
  standardFooter: string;
  freeDeliveryDefault: string;
  expressDeliveryDefault: string;
  locale: LandingThemeLocale;
  leading: string;
  animate: boolean;
}) {
  const editing = Boolean(useEditController());
  const featured = fspIsFeaturedPack(item.title);
  const cleanTitle = fspCleanPackTitle(packDisplayTitle(product, index, item.title));
  const { detail, price, compare } = fspPackDisplayPricing(
    item,
    index,
    items,
    product,
    locale,
  );
  const featureLines = fspExtractFeatureLines(item.body);

  /* Auto-build a "Save Y%" snippet when price+MRP both parse numerically.
   * Authors can override by providing an explicit MRP/Save line. */
  const priceNum = fspParsePriceNumber(price);
  const mrpNum = fspParsePriceNumber(compare);
  const autoSave = fspSavingsLine(priceNum, mrpNum, locale);

  const labelFocusedBeforeInteraction = useRef(false);

  const handlePackOrderMouseDownCapture = (e: MouseEvent<HTMLAnchorElement>) => {
    const labelEl = e.currentTarget.querySelector<HTMLElement>(
      "[data-lp-editable][data-lp-field-path='ctaLabel']",
    );
    labelFocusedBeforeInteraction.current =
      editing && labelEl != null && document.activeElement === labelEl;
    if (editing && isInlineEditableTarget(e.target)) {
      e.preventDefault();
    }
  };

  const handlePackOrderClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (
      editing &&
      isInlineEditableTarget(e.target) &&
      (labelFocusedBeforeInteraction.current || hasNonEmptyTextSelection())
    ) {
      e.preventDefault();
      return;
    }

    e.preventDefault();
    onPackOrder?.(index);
    requestAnimationFrame(() => fspScrollToCheckout(checkoutAnchorId));
  };

  return (
    <motion.article
      className={`${
        featured ? fspCardFeatured : fspCard
      } group relative flex h-full w-full min-w-0 flex-col overflow-hidden ${
        featured ? "lg:-mt-3 lg:mb-0" : ""
      }`}
      initial={animate ? { opacity: 0, y: 24 } : false}
      whileInView={animate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: "easeOut", delay: index * 0.06 }}
    >
      {featured ? (
        <div className="flex items-center justify-center gap-2 bg-[#FACC15] py-2 font-display text-[11px] font-black uppercase tracking-[0.2em] text-[#0F172A]">
          <Flame className="h-3.5 w-3.5" aria-hidden />
          <EditableText
            as="span"
            blockId={blockId}
            path="badgeLabel"
            value={popularLabel}
            placeholder={fspMostPopularLabel(locale)}
            ariaLabel="Featured pack badge"
          />
        </div>
      ) : null}

      <div className="p-5 sm:p-6">
        <RemoveItemButton blockId={blockId} arrayPath="items" index={index} />
        {/* Product photo — portrait 4∶5, bold rounded card */}
        <div className="relative mb-5">
          <EditableMediaSlot
            blockId={blockId}
            slot="fsp.rail.card"
            label={`Pack ${index + 1} image`}
            src={item.imageUrl?.trim() || null}
            alt={cleanTitle}
            className="w-full"
            objectFit={item.imageObjectFit}
            objectPosition={item.imageObjectPosition}
            urlPath={`items.${index}.imageUrl`}
            imageIdPath={`items.${index}.imageTenantImageId`}
            fitPath={`items.${index}.imageObjectFit`}
            positionPath={`items.${index}.imageObjectPosition`}
            currentImageId={item.imageTenantImageId}
          />
          {/* Bottom-right "% off" stamp for featured cards (auto when available) */}
          {featured && autoSave ? (
            <span className="absolute -bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-[#EF4444] px-2.5 py-1 font-display text-[11px] font-black uppercase tracking-[0.14em] text-white shadow-[0_10px_24px_-6px_rgba(239,68,68,0.55)]">
              <Zap className="h-3 w-3" aria-hidden />
              {autoSave.percent}
            </span>
          ) : null}
          {!featured ? (
            <span className={`${fspBadgeNew} absolute -top-2 left-2 rotate-[-3deg]`}>
              <EditableText
                as="span"
                blockId={blockId}
                path={`items.${index}.icon`}
                value={item.icon?.trim() || newBadgeDefault}
                placeholder={newBadgeDefault}
                ariaLabel={`Pack ${index + 1} new badge`}
              />
            </span>
          ) : null}
        </div>

        {editing ? (
          <div className="space-y-3">
            <EditableText
              as="h3"
              blockId={blockId}
              path={`items.${index}.title`}
              value={item.title}
              placeholder="Pack title"
              ariaLabel={`Pack ${index + 1} title`}
              className={`font-display text-lg font-extrabold leading-snug tracking-tight text-[#0F172A] sm:text-xl ${fspPackCopy}`}
            />
            <EditableText
              as="div"
              blockId={blockId}
              path={`items.${index}.body`}
              value={item.body}
              multiline
              placeholder={"Details\n৳0\n• Benefit"}
              ariaLabel={`Pack ${index + 1} body`}
              className={`whitespace-pre-wrap text-[13.5px] text-[#475569] ${fspPackCopy}`}
              style={{ lineHeight: leading }}
            />
          </div>
        ) : (
          <>
            <h3
              className={`font-display text-lg font-extrabold leading-snug tracking-tight text-[#0F172A] sm:text-xl ${fspPackCopy}`}
            >
              {cleanTitle}
            </h3>
            {detail ? (
              <p
                className={`mt-2 text-[13.5px] text-[#475569] ${fspPackCopy}`}
                style={{ lineHeight: leading }}
              >
                {detail}
              </p>
            ) : null}

            {/* Price block — DEAL price wins, MRP strike sits beside */}
            <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-1 border-b border-dashed border-[color-mix(in_srgb,#0F172A_12%,#E5E7EB)] pb-4">
              {price ? (
                <p className={`${fspPriceCompact} text-[#EF4444]`}>{price}</p>
              ) : null}
              {compare ? (
                <p className={`${fspPriceStrike} mb-0.5 text-[#64748B]`}>{compare}</p>
              ) : null}
            </div>
            {autoSave ? (
              <p className="mt-3">
                <span className={fspSavingsRibbonLight}>{autoSave.amount}</span>
                <span className="ml-2 align-middle font-display text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-[#F97316]">
                  {autoSave.percent}
                </span>
              </p>
            ) : null}

            {featureLines.length > 0 ? (
              <ul className="mt-5 space-y-2.5 text-[14px]">
                {featureLines.map((line, fi) => (
                  <li key={fi} className="flex items-start gap-2">
                    <span
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FACC15] text-[#0F172A]"
                      aria-hidden
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span className={`text-[#0F172A] ${fspPackCopy}`}>{line}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        )}

        <a
          href={href}
          className={`${featured ? fspCtaPrimary : fspCtaOrder} mt-7`}
          onMouseDownCapture={handlePackOrderMouseDownCapture}
          onClick={handlePackOrderClick}
        >
          <ShoppingBag className="h-4 w-4" aria-hidden />
          <EditableText
            as="span"
            blockId={blockId}
            path="ctaLabel"
            value={ctaLabel}
            placeholder={locale === "bn" ? "এই ডিল নিন" : "Grab this deal"}
            ariaLabel="Pack order CTA"
          />
        </a>

        {featured ? (
          <p className="mt-3 flex items-center justify-center gap-1.5 font-display text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0F172A]/70">
            <Gift className="h-3 w-3 text-[#F97316]" aria-hidden />
            <EditableText
              as="span"
              blockId={blockId}
              path="subheading"
              value={featuredFooter}
              placeholder={freeDeliveryDefault}
              ariaLabel="Featured pack footer note"
            />
          </p>
        ) : (
          <p className="mt-3 flex items-center justify-center gap-1.5 font-display text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0F172A]/60">
            <Truck className="h-3 w-3 text-[#F97316]" aria-hidden />
            <EditableText
              as="span"
              blockId={blockId}
              path="sectionEyebrow"
              value={standardFooter}
              placeholder={expressDeliveryDefault}
              ariaLabel="Pack delivery note"
            />
          </p>
        )}
      </div>
    </motion.article>
  );
}
