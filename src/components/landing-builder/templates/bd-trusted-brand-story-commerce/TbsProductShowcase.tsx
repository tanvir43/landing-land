"use client";

import { useRef, type MouseEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Star, HandHeart, Check, Gift, Truck, ShoppingBag } from "lucide-react";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  hasNonEmptyTextSelection,
  isInlineEditableTarget,
} from "@/components/landing-builder/edit/editable-link-guard";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { TbsSectionShell } from "./TbsSectionShell";
import {
  tbsCard,
  tbsCardFeatured,
  tbsChapter,
  tbsCtaOrder,
  tbsCtaPrimary,
  tbsH2,
  tbsPackCopy,
  tbsRailCardW,
} from "./tbs-layout";
import {
  tbsAnimateEntrance,
  tbsCheckoutHref,
  tbsCleanPackTitle,
  tbsFeaturedLabel,
  tbsIsFeaturedPack,
  tbsLeadingVar,
  tbsPackDisplayPricing,
  tbsScrollToCheckout,
  tbsSectionEyebrow,
} from "./tbs-utils";
import {
  packBlockItemAt,
  packDisplayIndices,
  packDisplayTitle,
  productDrivesPackVariants,
} from "@/lib/pack-variant-sync";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

/**
 * Product showcase — single card list switches rail ↔ grid via @container @5xl
 * so live pages never hide both layouts; entrance motion is preview-only.
 */
export function TbsProductShowcase({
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
  const animate = tbsAnimateEntrance(preview, reduced, previewViewport);
  const leading = tbsLeadingVar(locale);
  const forceRail = previewViewport === "mobile";
  const forceGrid = previewViewport === "desktop";
  const items = block.items;
  const packRows = packDisplayIndices(product, items);
  if (packRows.length === 0) return null;

  const href = tbsCheckoutHref(checkoutAnchorId);
  const packCtaDefault =
    locale === "bn" ? "এই প্যাক নিরাপদে অর্ডার করুন" : "Order this pack safely";
  const ctaLabel = block.ctaLabel?.trim() || packCtaDefault;
  const swipeHintDefault =
    locale === "bn" ? "স্ক্রল করে অন্য প্যাকেজ দেখুন →" : "Scroll to see more packs →";
  const swipeHint = block.sectionLabel?.trim() || swipeHintDefault;
  const popularLabel = block.badgeLabel?.trim() || tbsFeaturedLabel(locale);
  const signatureDefault = locale === "bn" ? "সিগনেচার" : "Signature";
  const giftFooterDefault =
    locale === "bn" ? "গিফট বক্স সহ ডেলিভারি" : "Delivery with gift box";
  const deliveryFooterDefault =
    locale === "bn" ? "নির্ভরযোগ্য ডেলিভারি" : "Reliable delivery";
  const featuredFooter = block.subheading?.trim() || giftFooterDefault;
  const standardFooter = block.sectionEyebrow?.trim() || deliveryFooterDefault;

  const scrollWrapClass = forceGrid
    ? "mt-12"
    : "mt-10 -mx-4 overflow-x-auto px-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden @5xl:mx-0 @5xl:mt-12 @5xl:overflow-visible @5xl:px-0";

  const listClass = forceGrid
    ? "grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 sm:gap-6"
    : forceRail
      ? "flex snap-x snap-mandatory gap-4 pb-4"
      : "flex snap-x snap-mandatory gap-4 pb-4 @5xl:grid @5xl:grid-cols-[repeat(3,minmax(17.5rem,1fr))] @5xl:gap-8 @5xl:overflow-visible @5xl:snap-none @5xl:pb-0";

  const itemClass = forceGrid
    ? "min-w-0"
    : `${tbsRailCardW} shrink-0 snap-start @5xl:min-w-0 @5xl:w-auto @5xl:shrink`;

  return (
    <TbsSectionShell tone="parchment" breath id="lp-product-showcase-anchor">
      <div className="@container min-w-0" data-maslama-vc="product-showcase">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${tbsChapter} justify-center`}>
            <HandHeart className="h-3.5 w-3.5" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={
                block.sectionEyebrow?.trim() ||
                tbsSectionEyebrow(locale, "product-showcase")
              }
              placeholder={tbsSectionEyebrow(locale, "product-showcase")}
              ariaLabel="Product showcase section eyebrow"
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
              ariaLabel="Product showcase heading"
              className={`${tbsH2} mt-3`}
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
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
              ariaLabel="Product showcase subheading"
              className={`mt-4 text-[#57534E] ${tbsPackCopy}`}
            />
          ) : null}
        </div>

        <div className={scrollWrapClass}>
          <ul className={listClass}>
            {packRows.map((i) => {
              const item = packBlockItemAt(items, i, product, locale);
              return (
              <li key={i} className={itemClass}>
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
                  packCtaDefault={packCtaDefault}
                  signatureDefault={signatureDefault}
                  featuredFooter={featuredFooter}
                  standardFooter={standardFooter}
                  giftFooterDefault={giftFooterDefault}
                  deliveryFooterDefault={deliveryFooterDefault}
                  locale={locale}
                  leading={leading}
                  animate={animate}
                />
              </li>
              );
            })}
          </ul>
        </div>

        {!forceGrid ? (
          <p className="mt-2 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C] @5xl:hidden">
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionLabel"
              value={swipeHint}
              placeholder={swipeHintDefault}
              ariaLabel="Scroll hint"
            />
          </p>
        ) : null}

        {productDrivesPackVariants(product) ? null : (
        <div className="mt-4 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ title: "New pack", body: "৳0\nDetails" }}
            label="Add pack"
          />
        </div>
        )}
      </div>
    </TbsSectionShell>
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
  packCtaDefault,
  signatureDefault,
  featuredFooter,
  standardFooter,
  giftFooterDefault,
  deliveryFooterDefault,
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
  packCtaDefault: string;
  signatureDefault: string;
  featuredFooter: string;
  standardFooter: string;
  giftFooterDefault: string;
  deliveryFooterDefault: string;
  locale: LandingThemeLocale;
  leading: string;
  animate: boolean;
}) {
  const editing = Boolean(useEditController());
  const featured = tbsIsFeaturedPack(item.title);
  const cleanTitle = tbsCleanPackTitle(packDisplayTitle(product, index, item.title));
  const { detail, price, compare } = tbsPackDisplayPricing(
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
    requestAnimationFrame(() => tbsScrollToCheckout(checkoutAnchorId));
  };

  return (
    <motion.article
      className={`${
        featured ? tbsCardFeatured : tbsCard
      } group relative flex h-full w-full min-w-0 flex-col overflow-hidden ${
        featured ? "@5xl:-mt-3 @5xl:mb-0" : ""
      }`}
      initial={animate ? { opacity: 0, y: 24 } : false}
      whileInView={animate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: "easeOut", delay: index * 0.06 }}
    >
      <RemoveItemButton blockId={blockId} arrayPath="items" index={index} />
      {featured ? (
        <div className="flex items-center justify-center gap-2 bg-[#F59E0B] py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#1C1917]">
          <Star className="h-3.5 w-3.5 fill-current" aria-hidden />
          <EditableText
            as="span"
            blockId={blockId}
            path="badgeLabel"
            value={popularLabel}
            placeholder={tbsFeaturedLabel(locale)}
            ariaLabel="Most popular badge"
          />
        </div>
      ) : null}

      <div className="p-5 sm:p-6">
        <div className="relative mb-5">
          <EditableMediaSlot
            blockId={blockId}
            slot="tbs.showcase.card"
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
            <span className="absolute -right-1 -top-1 inline-flex items-center gap-1 rounded-full bg-[#166534] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_8px_18px_-6px_rgba(22,101,52,0.4)]">
              <HandHeart className="h-3 w-3" aria-hidden />
              <EditableText
                as="span"
                blockId={blockId}
                path={`items.${index}.icon`}
                value={item.icon?.trim() || signatureDefault}
                placeholder={signatureDefault}
                ariaLabel={`Pack ${index + 1} signature badge`}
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
              className={`w-full min-w-0 text-left font-[family-name:var(--lp-font-display)] text-lg font-bold leading-snug tracking-tight text-[#1C1917] sm:text-xl ${tbsPackCopy}`}
            />
            <EditableText
              as="div"
              blockId={blockId}
              path={`items.${index}.body`}
              value={item.body}
              multiline
              placeholder={"Price line\nDetails (one per line)"}
              ariaLabel={`Pack ${index + 1} details`}
              className={`w-full min-w-0 whitespace-pre-wrap text-left text-[13.5px] text-[#57534E] ${tbsPackCopy}`}
              style={{ lineHeight: leading }}
            />
          </div>
        ) : (
          <>
            <h3
              className={`w-full min-w-0 text-left font-[family-name:var(--lp-font-display)] text-lg font-bold leading-snug tracking-tight text-[#1C1917] sm:text-xl ${tbsPackCopy}`}
            >
              {cleanTitle}
            </h3>
            {detail ? (
              <p
                className={`mt-2 w-full min-w-0 text-left text-[13.5px] text-[#57534E] ${tbsPackCopy}`}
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
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FEFCE8] text-[#166534] ring-1 ring-inset ring-[color-mix(in_srgb,#166534_20%,#E7E5E4)]"
                      aria-hidden
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span className={`min-w-0 flex-1 text-left text-[#1C1917] ${tbsPackCopy}`}>
                      {line}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}

            {price || compare ? (
              <div className="mt-5 border-t border-dashed border-[color-mix(in_srgb,#166534_18%,#E7E5E4)] pt-4">
                {price ? (
                  <p
                    className={`font-[family-name:var(--lp-font-display)] text-[1.65rem] font-bold leading-none tracking-tight text-[#1C1917] tabular-nums sm:text-[2rem] ${tbsPackCopy}`}
                  >
                    {price}
                  </p>
                ) : null}
                {compare ? (
                  <p
                    className={`mt-3 text-[12px] font-semibold uppercase tracking-[0.1em] text-[#B45309] ${tbsPackCopy}`}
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
          className={`${featured ? tbsCtaPrimary : tbsCtaOrder} mt-7`}
          onMouseDownCapture={handlePackOrderMouseDownCapture}
          onClick={handlePackOrderClick}
        >
          <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden />
          <EditableText
            as="span"
            blockId={blockId}
            path="ctaLabel"
            value={ctaLabel}
            placeholder={packCtaDefault}
            ariaLabel="Pack order CTA"
          />
        </a>

        {featured ? (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
            <Gift className="h-3 w-3" aria-hidden />
            <EditableText
              as="span"
              blockId={blockId}
              path="subheading"
              value={featuredFooter}
              placeholder={giftFooterDefault}
              ariaLabel="Featured pack footer note"
            />
          </p>
        ) : (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#78716C]">
            <Truck className="h-3 w-3" aria-hidden />
            <EditableText
              as="span"
              blockId={blockId}
              path="sectionEyebrow"
              value={standardFooter}
              placeholder={deliveryFooterDefault}
              ariaLabel="Pack delivery note"
            />
          </p>
        )}
      </div>
    </motion.article>
  );
}
