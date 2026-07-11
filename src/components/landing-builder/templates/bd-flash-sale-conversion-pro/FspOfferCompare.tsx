"use client";

import type { CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BadgePercent, Flame, Tag } from "lucide-react";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import {
  isProductPriced,
  structuredOfferFromProduct,
} from "@/lib/landing-product-deal-copy";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { FspSectionShell } from "./FspSectionShell";
import {
  fspBadgeOffer,
  fspCardDark,
  fspCtaYellow,
  fspChapter,
  fspH2,
  fspPriceLarge,
  fspSavingsRibbon,
} from "./fsp-layout";
import {
  fspAnimateEntrance,
  fspCheckoutHref,
  fspLeadingVar,
  fspParsePriceNumber,
  fspPreferCompactLayout,
  fspSavingsLine,
  fspSectionEyebrow,
} from "./fsp-utils";

type Block = Extract<LandingBlock, { type: "metrics" }>;

/**
 * FSP Offer Compare — premium "regular vs deal price" reveal section.
 *
 * Block convention (uses the shared `metrics` schema so no DB migration):
 *   items[0]  →  Regular / MRP price       (value=price, label="MRP")
 *   items[1]  →  Today's / deal price      (value=price, label="Today")
 *   items[2]  →  You save                  (value=amount, label="Save")
 *   items[3]  →  Discount percent          (value="60", suffix="%", label="Off")
 *
 * Visual recipe:
 *  - Dark "arena" surface so the prices read like a stage spotlight
 *  - Left: HUGE strike-through MRP, faded amber
 *  - Center: Big yellow arrow → reveal
 *  - Right: HUGE bright deal price + savings ribbon below
 *  - Below: 3-line urgency caption + secondary CTA
 *
 * If the block carries unusual items (count != 4 or non-numeric), the
 * component degrades gracefully — it still renders all items in a
 * 4-up grid so tenants can customize without breaking the layout.
 */
export function FspOfferCompare({
  block,
  product,
  locale,
  checkoutAnchorId,
  preview,
  previewViewport,
}: {
  block: Block;
  product: LandingProduct;
  locale: LandingThemeLocale;
  checkoutAnchorId: string | null;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const animate = fspAnimateEntrance(preview, reduced, previewViewport);
  const leading = fspLeadingVar(locale);
  const editing = Boolean(useEditController());
  const items = block.items;
  if (items.length === 0 && !editing) return null;

  /* Try the "structured 4-cell" layout first — product modal wins when priced. */
  const structured =
    structuredOfferFromProduct(product, locale) ??
    parseStructuredOfferItems(items, locale);
  const priceFromProduct = isProductPriced(product);

  const href = fspCheckoutHref(checkoutAnchorId);
  const ctaLabelDefault = locale === "bn" ? "এই দামে অর্ডার করুন" : "Grab this price";
  const ctaLabel = block.ctaLabel?.trim() || ctaLabelDefault;
  const urgencyLineDefault =
    locale === "bn"
      ? "এই দাম শুধুমাত্র এই ফ্ল্যাশ সেল চলাকালীন। স্টক শেষ হলে স্বাভাবিক মূল্যে ফেরত যাবে।"
      : "This price is live only during the flash sale. Once stock is gone, regular pricing resumes.";
  const youSaveDefault = locale === "bn" ? "মোট সেভ" : "You save";
  const todayOnlyDefault = locale === "bn" ? "শুধু আজ" : "Today only";

  return (
    <FspSectionShell tone="arena" breath id="lp-offer-compare-anchor">
      <div data-maslama-vc="offer-compare">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${fspChapter} justify-center text-[#F97316]`}>
            <BadgePercent className="h-3.5 w-3.5" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={block.sectionEyebrow?.trim() || fspSectionEyebrow(locale, "offer-compare")}
              placeholder={fspSectionEyebrow(locale, "offer-compare")}
              ariaLabel="Offer compare section eyebrow"
            />
          </p>
          {block.heading || editing ? (
            <EditableText
              as="h2"
              blockId={block.id}
              path="heading"
              value={block.heading}
              hideWhenEmpty={!editing}
              placeholder="Section heading"
              ariaLabel="Offer compare heading"
              className={`${fspH2} mt-3 text-white`}
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.08 }}
            />
          ) : null}
          <EditableText
            as="p"
            blockId={block.id}
            path="subheading"
            value={block.subheading?.trim() || urgencyLineDefault}
            placeholder={urgencyLineDefault}
            ariaLabel="Offer compare urgency line"
            className="mt-4 text-[15px] text-white/70 sm:text-[16px]"
            style={{ lineHeight: leading }}
          />
        </div>

        {structured ? (
          <StructuredOfferGrid
            block={block}
            structured={structured}
            locale={locale}
            animate={animate}
            previewViewport={previewViewport}
            priceFromProduct={priceFromProduct}
            youSaveDefault={youSaveDefault}
            todayOnlyDefault={todayOnlyDefault}
          />
        ) : (
          <GenericMetricsGrid block={block} items={items} animate={animate} />
        )}

        {editing ? (
          <div className="mt-6 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="items"
              item={{ value: "৳0", label: "Label", suffix: "" }}
              label="Add price cell"
            />
          </div>
        ) : null}

        <div className="mt-10 flex justify-center">
          <a href={href} className={fspCtaYellow}>
            <Flame className="h-4 w-4" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="ctaLabel"
              value={ctaLabel}
              placeholder={ctaLabelDefault}
              ariaLabel="Offer compare CTA"
            />
            <ArrowRight
              aria-hidden
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            />
          </a>
        </div>
      </div>
    </FspSectionShell>
  );
}

type StructuredOffer = {
  mrp: { value: string; label: string };
  deal: { value: string; label: string };
  saveAmount: { value: string; label: string };
  savePercent: { value: string; suffix: string; label: string };
};

/**
 * Pull a strict 4-cell "MRP / DEAL / SAVE / OFF%" layout from the
 * persisted metrics items. Falls back to null when the block doesn't
 * match (so the renderer drops to a generic 4-up grid).
 *
 * Strategy: take items in order, then back-fill missing cells (e.g.
 * "save amount" / "save %") from the MRP and deal prices when both
 * parse as numbers — gives tenants the option of just authoring two
 * items (mrp + deal) and getting the savings auto-computed.
 */
function parseStructuredOfferItems(
  items: Block["items"],
  locale: LandingThemeLocale,
): StructuredOffer | null {
  if (items.length < 2) return null;
  const [a, b, c, d] = items;
  if (!a || !b) return null;

  const mrp = { value: a.value, label: a.label };
  const deal = { value: b.value, label: b.label };

  /* Compute auto-savings line when both prices parse. */
  const mrpNum = fspParsePriceNumber(mrp.value);
  const dealNum = fspParsePriceNumber(deal.value);
  const auto = fspSavingsLine(dealNum, mrpNum, locale);

  const saveAmount = c
    ? { value: c.value, label: c.label }
    : auto
      ? {
          value: auto.amount.replace(/^(?:সেভ|Save)\s*/i, ""),
          label: locale === "bn" ? "মোট সেভ" : "You save",
        }
      : null;

  const savePercent = d
    ? {
        value: d.value,
        suffix: d.suffix ?? "%",
        label: d.label,
      }
    : auto
      ? {
          value: auto.percent.replace(/[^0-9০-৯]/g, ""),
          suffix: "%",
          label: locale === "bn" ? "ডিসকাউন্ট" : "Discount",
        }
      : null;

  if (!saveAmount || !savePercent) return null;
  return { mrp, deal, saveAmount, savePercent };
}

function StructuredOfferGrid({
  block,
  structured,
  locale,
  animate,
  previewViewport,
  priceFromProduct = false,
  youSaveDefault,
  todayOnlyDefault,
}: {
  block: Block;
  structured: StructuredOffer;
  locale: LandingThemeLocale;
  animate: boolean;
  previewViewport?: "mobile" | "desktop";
  priceFromProduct?: boolean;
  youSaveDefault: string;
  todayOnlyDefault: string;
}) {
  const compact = fspPreferCompactLayout(previewViewport);
  const sideBySide = previewViewport === "desktop";

  const priceCell = (
    path: string,
    value: string,
    placeholder: string,
    ariaLabel: string,
    className: string,
    style?: CSSProperties,
  ) =>
    priceFromProduct ? (
      <p className={className} style={style}>
        {value}
      </p>
    ) : (
      <EditableText
        as="p"
        blockId={block.id}
        path={path}
        value={value}
        placeholder={placeholder}
        ariaLabel={ariaLabel}
        className={className}
        style={style}
      />
    );

  const inlinePrice = (
    path: string,
    value: string,
    placeholder: string,
    ariaLabel: string,
    className?: string,
  ) =>
    priceFromProduct ? (
      <span className={className}>{value}</span>
    ) : (
      <EditableText
        as="span"
        blockId={block.id}
        path={path}
        value={value}
        placeholder={placeholder}
        ariaLabel={ariaLabel}
        className={className}
      />
    );

  const gridClass = sideBySide
    ? "mt-9 grid grid-cols-1 items-stretch gap-4 min-[520px]:grid-cols-[minmax(0,5fr)_auto_minmax(0,5fr)] min-[520px]:gap-5"
    : compact
      ? "mt-9 grid items-stretch gap-4"
      : "mt-9 grid items-stretch gap-4 lg:grid-cols-12 lg:gap-5";

  const mrpCol = sideBySide ? "" : "lg:col-span-5";
  const arrowCol = sideBySide ? "" : "lg:col-span-2";
  const dealCol = sideBySide ? "" : "lg:col-span-5";

  return (
    <div className={gridClass}>
      {/* MRP card */}
      <motion.div
        className={`${fspCardDark} min-w-0 w-full bg-white/8 ring-white/10 ${mrpCol}`}
        initial={animate ? { opacity: 0, y: 16 } : false}
        whileInView={animate ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="px-5 py-6 sm:px-7 sm:py-8">
          <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/55">
            <EditableText
              as="span"
              blockId={block.id}
              path="items.0.label"
              value={structured.mrp.label || (locale === "bn" ? "নিয়মিত দাম" : "Regular price")}
              placeholder={locale === "bn" ? "নিয়মিত দাম" : "Regular price"}
              ariaLabel="MRP label"
            />
          </p>
          {priceCell(
            "items.0.value",
            structured.mrp.value,
            "MRP",
            "MRP value",
            `${fspPriceLarge} mt-3 text-white/55`,
            { textDecoration: "line-through" },
          )}
          <p className="mt-3 text-[12px] text-white/60">
            {locale === "bn"
              ? "ফ্ল্যাশ সেল ছাড়া এই দামেই বিক্রি হয়"
              : "Default catalog pricing outside the flash sale"}
          </p>
        </div>
      </motion.div>

      {/* Big arrow reveal */}
      <motion.div
        className={`flex items-center justify-center ${arrowCol}`}
        initial={animate ? { opacity: 0, scale: 0.7 } : false}
        whileInView={animate ? { opacity: 1, scale: 1 } : undefined}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55, ease: "easeOut", delay: 0.1 }}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FACC15] text-[#0F172A] shadow-[0_18px_36px_-12px_rgba(250,204,21,0.6)] lg:h-14 lg:w-14">
          <ArrowRight
            aria-hidden
            className={
              sideBySide
                ? "h-6 w-6 lg:h-7 lg:w-7"
                : compact
                  ? "h-6 w-6 rotate-90"
                  : "h-6 w-6 rotate-90 lg:h-7 lg:w-7 lg:rotate-0"
            }
          />
        </span>
      </motion.div>

      {/* Deal card with savings ribbon */}
      <motion.div
        className={`relative min-w-0 w-full ${dealCol}`}
        initial={animate ? { opacity: 0, y: 16 } : false}
        whileInView={animate ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.05 }}
      >
        <div className="rounded-[22px] border-2 border-[#FACC15] bg-gradient-to-br from-[#EF4444] via-[#F97316] to-[#F97316] px-5 py-6 text-white shadow-[0_28px_56px_-18px_rgba(239,68,68,0.6)] sm:px-7 sm:py-8">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="min-w-0 font-display text-[11px] font-extrabold uppercase tracking-[0.18em] text-white">
              <EditableText
                as="span"
                blockId={block.id}
                path="items.1.label"
                value={
                  structured.deal.label ||
                  (locale === "bn" ? "ফ্ল্যাশ সেল দাম" : "Flash sale price")
                }
                placeholder={locale === "bn" ? "ফ্ল্যাশ সেল দাম" : "Flash sale price"}
                ariaLabel="Deal label"
              />
            </p>
            <span className={`${fspBadgeOffer} shrink-0 whitespace-nowrap`}>
              <Tag className="h-3 w-3 shrink-0" aria-hidden />
              {inlinePrice(
                "items.3.value",
                structured.savePercent.value,
                "60",
                "Discount percent value",
              )}
              {inlinePrice(
                "items.3.suffix",
                structured.savePercent.suffix,
                "%",
                "Discount percent suffix",
              )}{" "}
              <EditableText
                as="span"
                blockId={block.id}
                path="items.3.label"
                value={
                  structured.savePercent.label || (locale === "bn" ? "ছাড়" : "off")
                }
                placeholder={locale === "bn" ? "ছাড়" : "off"}
                ariaLabel="Discount label"
              />
            </span>
          </div>
          {priceCell(
            "items.1.value",
            structured.deal.value,
            "Deal price",
            "Deal value",
            `${fspPriceLarge} mt-3 text-white`,
            { textShadow: "0 4px 18px rgba(15,23,42,0.45)" },
          )}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className={fspSavingsRibbon}>
              <EditableText
                as="span"
                blockId={block.id}
                path="sectionLabel"
                value={block.sectionLabel?.trim() || youSaveDefault}
                placeholder={youSaveDefault}
                ariaLabel="You save label"
              />{" "}
              {inlinePrice(
                "items.2.value",
                structured.saveAmount.value,
                "Save amount",
                "Save amount value",
              )}
            </span>
            <span className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-white/85">
              <EditableText
                as="span"
                blockId={block.id}
                path="trustChips.0"
                value={block.trustChips?.[0]?.trim() || todayOnlyDefault}
                placeholder={todayOnlyDefault}
                ariaLabel="Today only label"
              />
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function GenericMetricsGrid({
  block,
  items,
  animate,
}: {
  block: Block;
  items: Block["items"];
  animate: boolean;
}) {
  return (
    <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((it, i) => (
        <motion.div
          key={`${it.label}-${i}`}
          className="relative rounded-[20px] border border-white/10 bg-white/6 px-5 py-5 text-white shadow-[0_18px_36px_-18px_rgba(15,23,42,0.6)] backdrop-blur"
          initial={animate ? { opacity: 0, y: 14 } : false}
          whileInView={animate ? { opacity: 1, y: 0 } : undefined}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45, ease: "easeOut", delay: i * 0.05 }}
        >
          <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
          <EditableText
            as="p"
            blockId={block.id}
            path={`items.${i}.label`}
            value={it.label}
            placeholder="Label"
            ariaLabel={`Metric ${i + 1} label`}
            className="font-display text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#FACC15]"
          />
          <p className={`${fspPriceLarge} mt-2 tabular-nums text-white`}>
            <EditableText
              as="span"
              blockId={block.id}
              path={`items.${i}.value`}
              value={it.value}
              placeholder="00"
              ariaLabel={`Metric ${i + 1} value`}
            />
            {it.suffix ? (
              <EditableText
                as="span"
                blockId={block.id}
                path={`items.${i}.suffix`}
                value={it.suffix}
                hideWhenEmpty
                placeholder="%"
                ariaLabel={`Metric ${i + 1} suffix`}
                className="ml-1 text-[1.05rem] font-extrabold text-white/65"
              />
            ) : null}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
