"use client";

import type { MouseEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Flame, Sprout, Check, Gift, Truck, ShoppingBag } from "lucide-react";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import { BoceSectionShell } from "./BoceSectionShell";
import {
  boceCard,
  boceCardFeatured,
  boceChapter,
  boceCtaOrder,
  boceCtaPrimary,
  boceH2,
  bocePackCopy,
  boceRailCardW,
} from "./boce-layout";
import {
  boceAnimateEntrance,
  boceCheckoutHref,
  boceCleanPackTitle,
  boceIsFeaturedPack,
  boceLeadingVar,
  boceMostPopularLabel,
  bocePackDisplayPricing,
  boceScrollToCheckout,
  boceSectionEyebrow,
} from "./boce-utils";
import {
  packBlockItemAt,
  packDisplayIndices,
  packDisplayTitle,
  productDrivesPackVariants,
} from "@/lib/pack-variant-sync";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

/**
 * Product rail — horizontal snap below @container 52rem; 3-up grid only when
 * the section is wide enough. previewViewport keeps the 768px editor frame
 * at 1–2 columns so Bengali pack copy never letter-stacks vertically.
 */
export function BoceProductShowcaseRail({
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
  /** Called when a pack order CTA is clicked (not in edit mode). */
  onPackOrder?: (index: number) => void;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const animate = boceAnimateEntrance(preview, reduced, previewViewport);
  const leading = boceLeadingVar(locale);
  const forceRail = previewViewport === "mobile";
  const forceGrid = previewViewport === "desktop";
  const items = block.items;
  const packRows = packDisplayIndices(product, items);
  if (packRows.length === 0) return null;

  const href = boceCheckoutHref(checkoutAnchorId);
  const packCtaDefault = locale === "bn" ? "এই প্যাকেজ অর্ডার করুন" : "Order this pack";
  const ctaLabel = block.ctaLabel?.trim() || packCtaDefault;
  const swipeHintDefault =
    locale === "bn" ? "স্ক্রল করে অন্য প্যাকেজ দেখুন →" : "Scroll to see more packs →";
  const swipeHint = block.sectionLabel?.trim() || swipeHintDefault;
  const popularLabel = block.badgeLabel?.trim() || boceMostPopularLabel(locale);
  const freshStockDefault = locale === "bn" ? "ফ্রেশ স্টক" : "Fresh stock";
  const freeDeliveryDefault =
    locale === "bn" ? "ফ্রি ডেলিভারি ইনক্লুডেড" : "Free delivery included";
  const delivery72Default = locale === "bn" ? "৭২ ঘণ্টায় ডেলিভারি" : "Delivered in 72h";
  const featuredFooter = block.subheading?.trim() || freeDeliveryDefault;
  const standardFooter = block.sectionEyebrow?.trim() || delivery72Default;

  return (
    <BoceSectionShell tone="canvas" breath id="lp-product-rail-anchor">
      <div className="@container min-w-0" data-maslama-vc="product-rail">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${boceChapter} justify-center`}>
            <Sprout className="h-3.5 w-3.5" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={block.sectionEyebrow?.trim() || boceSectionEyebrow(locale, "product-rail")}
              placeholder={boceSectionEyebrow(locale, "product-rail")}
              ariaLabel="Product rail section eyebrow"
            />
          </p>
          <EditableText
            as="h2"
            blockId={block.id}
            path="heading"
            value={block.heading}
            hideWhenEmpty
            placeholder="Section heading"
            ariaLabel="Product rail heading"
            className={`${boceH2} mt-3`}
            style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
          />
          <EditableText
            as="p"
            blockId={block.id}
            path="subheading"
            value={block.subheading}
            hideWhenEmpty
            placeholder="Subheading"
            ariaLabel="Product rail subheading"
            className={`mt-4 text-[var(--lp-muted)] ${bocePackCopy}`}
          />
        </div>

        <div
          className={
            forceGrid ? "hidden" : forceRail ? "mt-10" : "mt-10 @[52rem]:hidden"
          }
        >
          <div className="-mx-4 overflow-x-auto px-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <ul className="flex snap-x snap-mandatory gap-4 pb-4">
              {packRows.map((i) => {
                const item = packBlockItemAt(items, i, product, locale);
                return (
                <li key={i} className={`${boceRailCardW} shrink-0 snap-start`}>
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
                    freshStockDefault={freshStockDefault}
                    freeDeliveryDefault={freeDeliveryDefault}
                    delivery72Default={delivery72Default}
                    packCtaDefault={packCtaDefault}
                    featuredFooter={featuredFooter}
                    standardFooter={standardFooter}
                    locale={locale}
                    leading={leading}
                    animate={animate}
                  />
                </li>
                );
              })}
            </ul>
          </div>
          <p className="mt-2 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-muted)]">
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
                ? "mt-12 grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 sm:gap-6"
                : "mt-12 hidden items-stretch gap-6 @[52rem]:grid @[52rem]:grid-cols-[repeat(3,minmax(17.5rem,1fr))] @[52rem]:gap-8"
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
              freshStockDefault={freshStockDefault}
              freeDeliveryDefault={freeDeliveryDefault}
              delivery72Default={delivery72Default}
              packCtaDefault={packCtaDefault}
              featuredFooter={featuredFooter}
              standardFooter={standardFooter}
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
            item={{ title: "New pack", body: "Details\n৳0\n• Benefit" }}
            label="Add pack"
          />
        </div>
        )}
      </div>
    </BoceSectionShell>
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
  freshStockDefault,
  freeDeliveryDefault,
  delivery72Default,
  packCtaDefault,
  featuredFooter,
  standardFooter,
  locale,
  leading,
  animate,
}: {
  blockId: string;
  product: LandingProduct;
  items: Block["items"];
  item: Extract<LandingBlock, { type: "package-grid" }>["items"][number];
  index: number;
  href: string;
  checkoutAnchorId: string | null;
  onPackOrder?: (index: number) => void;
  ctaLabel: string;
  popularLabel: string;
  freshStockDefault: string;
  freeDeliveryDefault: string;
  delivery72Default: string;
  packCtaDefault: string;
  featuredFooter: string;
  standardFooter: string;
  locale: LandingThemeLocale;
  leading: string;
  animate: boolean;
}) {
  const featured = boceIsFeaturedPack(item.title);
  const cleanTitle = boceCleanPackTitle(packDisplayTitle(product, index, item.title));
  const { detail, price, compare } = bocePackDisplayPricing(
    item,
    index,
    items,
    product,
    locale,
  );
  const featureLines = item.body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("•") || l.startsWith("-") || l.startsWith("✓"))
    .map((l) => l.replace(/^[-•✓]\s*/, ""));
  const editing = Boolean(useEditController());

  const ctaInner = (
    <>
      <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden />
      <EditableText
        as="span"
        blockId={blockId}
        path="ctaLabel"
        value={ctaLabel}
        placeholder={packCtaDefault}
        ariaLabel="Pack order CTA"
      />
    </>
  );

  const isEditableTarget = (target: EventTarget | null) =>
    target instanceof HTMLElement && Boolean(target.closest("[data-lp-editable]"));

  const handlePackOrderMouseDown = (e: MouseEvent) => {
    if (editing && isEditableTarget(e.target)) {
      e.preventDefault();
    }
  };

  const handlePackOrderClick = (e: MouseEvent) => {
    const selection = window.getSelection();
    const hasTextSelection = Boolean(selection && selection.toString().trim().length > 0);

    if (editing && (isEditableTarget(e.target) || hasTextSelection)) {
      e.preventDefault();
      return;
    }

    e.preventDefault();
    onPackOrder?.(index);
    requestAnimationFrame(() => boceScrollToCheckout(checkoutAnchorId));
  };

  return (
    <motion.article
      className={`${
        featured ? boceCardFeatured : boceCard
      } group relative flex h-full w-full min-w-0 flex-col overflow-hidden ${
        featured ? "@[52rem]:-mt-3 @[52rem]:mb-0" : ""
      }`}
      initial={animate ? { opacity: 0, y: 24 } : false}
      whileInView={animate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: "easeOut", delay: index * 0.06 }}
    >
      {featured ? (
        <div className="flex items-center justify-center gap-2 bg-[var(--lp-accent)] py-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[var(--lp-accent-ink)]">
          <Flame className="h-3.5 w-3.5" aria-hidden />
          <EditableText
            as="span"
            blockId={blockId}
            path="badgeLabel"
            value={popularLabel}
            placeholder={boceMostPopularLabel(locale)}
            ariaLabel="Most popular badge"
          />
        </div>
      ) : null}

      <div className="p-5 sm:p-6">
        {!(productDrivesPackVariants(product) && index >= items.length) ? (
          <RemoveItemButton blockId={blockId} arrayPath="items" index={index} />
        ) : null}
        <div className="relative mb-5">
          <EditableMediaSlot
            blockId={blockId}
            slot="boce.rail.card"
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
          {featured ? (
            <span className="absolute -right-1 -top-1 inline-flex items-center gap-1 rounded-full bg-[var(--lp-primary)] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[var(--lp-primary-ink)] shadow-[0_8px_18px_-6px_color-mix(in_srgb,var(--lp-primary)_55%,transparent)]">
              <Sprout className="h-3 w-3" aria-hidden />
              <EditableText
                as="span"
                blockId={blockId}
                path={`items.${index}.icon`}
                value={item.icon?.trim() || freshStockDefault}
                placeholder={freshStockDefault}
                ariaLabel={`Pack ${index + 1} stock badge`}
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
              className={`w-full min-w-0 text-left font-display text-lg font-extrabold leading-snug tracking-tight text-[var(--lp-text)] sm:text-xl ${bocePackCopy}`}
            />
            <EditableText
              as="div"
              blockId={blockId}
              path={`items.${index}.body`}
              value={item.body}
              multiline
              placeholder={"Details\n৳0\n• Benefit"}
              ariaLabel={`Pack ${index + 1} body`}
              className={`w-full min-w-0 whitespace-pre-wrap text-left text-[13.5px] text-[var(--lp-muted)] ${bocePackCopy}`}
              style={{ lineHeight: leading }}
            />
          </div>
        ) : (
          <>
            <h3
              className={`w-full min-w-0 text-left font-display text-lg font-extrabold leading-snug tracking-tight text-[var(--lp-text)] sm:text-xl ${bocePackCopy}`}
            >
              {cleanTitle}
            </h3>
            {detail ? (
              <p
                className={`mt-2 w-full min-w-0 text-left text-[13.5px] text-[var(--lp-muted)] ${bocePackCopy}`}
                style={{ lineHeight: leading }}
              >
                {detail}
              </p>
            ) : null}

            {featureLines.length > 0 ? (
              <ul className="mt-5 space-y-2.5 text-[14px]">
                {featureLines.map((line, fi) => (
                  <li key={fi} className="flex items-start gap-2">
                    <span
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--lp-primary)_12%,var(--lp-surface-alt))] text-[var(--lp-primary)]"
                      aria-hidden
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span className={`min-w-0 flex-1 text-left text-[var(--lp-text)] ${bocePackCopy}`}>
                      {line}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}

            {price || compare ? (
              <div className="mt-5 border-t border-dashed border-[color-mix(in_srgb,var(--lp-primary)_18%,var(--lp-border))] pt-4">
                {price ? (
                  <p
                    className={`font-display text-[1.65rem] font-extrabold leading-none tracking-tight text-[var(--lp-text)] tabular-nums sm:text-[2rem] ${bocePackCopy}`}
                  >
                    {price}
                  </p>
                ) : null}
                {compare ? (
                  <p
                    className={`mt-3 text-[12px] font-bold uppercase tracking-[0.1em] text-[var(--lp-accent)] ${bocePackCopy}`}
                  >
                    {compare}
                  </p>
                ) : null}
              </div>
            ) : null}
          </>
        )}

        <a
          href={href}
          className={`${featured ? boceCtaPrimary : boceCtaOrder} mt-7`}
          onMouseDown={handlePackOrderMouseDown}
          onClick={handlePackOrderClick}
        >
          {ctaInner}
        </a>

        {featured ? (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--lp-muted)]">
            <Gift className="h-3 w-3" aria-hidden />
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
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[var(--lp-muted)]">
            <Truck className="h-3 w-3" aria-hidden />
            <EditableText
              as="span"
              blockId={blockId}
              path="sectionEyebrow"
              value={standardFooter}
              placeholder={delivery72Default}
              ariaLabel="Pack delivery note"
            />
          </p>
        )}
      </div>
    </motion.article>
  );
}
