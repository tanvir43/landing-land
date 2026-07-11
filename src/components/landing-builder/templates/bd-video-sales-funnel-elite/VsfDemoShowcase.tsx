"use client";

import type { MouseEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Play, ShoppingBag } from "lucide-react";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { VsfSectionShell } from "./VsfSectionShell";
import {
  vsfCard,
  vsfCardFeatured,
  vsfChapter,
  vsfCtaOrder,
  vsfEditorRemovePadCard,
  vsfH2,
  vsfH3,
  vsfRailCardW,
} from "./vsf-layout";
import {
  vsfCheckoutHref,
  vsfExtractFeatureLines,
  vsfIsFeaturedPack,
  vsfLeadingVar,
  vsfMostPopularLabel,
  vsfPackDisplayPricing,
  vsfRevealOnScroll,
  vsfScrollToCheckout,
  vsfSectionEyebrow,
} from "./vsf-utils";
import {
  packBlockItemAt,
  packDisplayIndices,
  packDisplayTitle,
  productDrivesPackVariants,
} from "@/lib/pack-variant-sync";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

export function VsfDemoShowcase({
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
  onPackOrder?: (index: number, item?: { title: string; body: string }) => void;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const editing = Boolean(useEditController());
  const editCtrl = useEditController();
  const reveal = vsfRevealOnScroll(reduced, preview, previewViewport);
  const leading = vsfLeadingVar(locale);
  const forceRail = previewViewport === "mobile";
  const forceGrid = previewViewport === "desktop";
  const items = block.items;
  const packRows = packDisplayIndices(product, items);
  if (packRows.length === 0) return null;

  const href = vsfCheckoutHref(checkoutAnchorId);
  const packCtaDefault = locale === "bn" ? "এই প্যাক নিন" : "Get this pack";
  const ctaLabel = block.ctaLabel?.trim() || packCtaDefault;
  const swipeHintDefault =
    locale === "bn" ? "সোয়াইপ করে সব ডেমো দেখুন →" : "Swipe through all demos →";
  const swipeHint = block.sectionLabel?.trim() || swipeHintDefault;
  const demoBadgeDefault = locale === "bn" ? "ডেমো" : "Demo";
  const popularLabel = block.badgeLabel?.trim() || vsfMostPopularLabel(locale);

  const isEditableTarget = (target: EventTarget | null) =>
    target instanceof HTMLElement && Boolean(target.closest("[data-lp-editable]"));

  const readPackItemFromCard = (
    article: Element | null,
    index: number,
    fallback: (typeof items)[0],
  ): { title: string; body: string } => {
    const read = (path: string) =>
      article
        ?.querySelector<HTMLElement>(`[data-lp-field-path="${path}"]`)
        ?.textContent?.trim();
    const title = read(`items.${index}.title`) ?? fallback.title;
    const body = read(`items.${index}.body`) ?? fallback.body;
    return { title, body };
  };

  const handlePackOrderMouseDown = (e: MouseEvent) => {
    if (editing && isEditableTarget(e.target)) {
      const editable = (e.target as HTMLElement).closest("[data-lp-editable]");
      const path = editable?.getAttribute("data-lp-field-path") ?? "";
      if (path === "ctaLabel") return;
      e.preventDefault();
    }
  };

  const handlePackOrderClick =
    (index: number, fallbackItem: (typeof items)[0]) => (e: MouseEvent) => {
      const selection = window.getSelection();
      const hasTextSelection = Boolean(selection && selection.toString().trim().length > 0);

      if (hasTextSelection) {
        e.preventDefault();
        return;
      }

      e.preventDefault();
      (document.activeElement as HTMLElement | null)?.blur?.();

      const article = e.currentTarget.closest("article");
      const { title, body } = readPackItemFromCard(article, index, fallbackItem);
      const item = { title, body };

      if (editCtrl && editing) {
        if (title !== fallbackItem.title) {
          editCtrl.patchField(block.id, `items.${index}.title`, title);
        }
        if (body !== fallbackItem.body) {
          editCtrl.patchField(block.id, `items.${index}.body`, body);
        }
      }

      onPackOrder?.(index, item);
      requestAnimationFrame(() => vsfScrollToCheckout(checkoutAnchorId));
    };

  const card = (i: number) => {
    const blockItem = items[i];
    const synced = packBlockItemAt(items, i, product, locale);
    const it = blockItem ? { ...blockItem, title: synced.title, body: synced.body } : synced;
    const featured = vsfIsFeaturedPack(it.title);
    const { detail, price, compare } = vsfPackDisplayPricing(it, i, items, product, locale);
    const displayTitle = packDisplayTitle(product, i, it.title);
    const bullets = vsfExtractFeatureLines(it.body);
    const shell = featured ? vsfCardFeatured : vsfCard;

    return (
      <motion.li
        key={i}
        className={`${vsfRailCardW} shrink-0 snap-start ${forceGrid ? "lg:w-auto lg:shrink" : ""}`}
        initial={reveal ? { opacity: 0, y: 16 } : false}
        whileInView={reveal ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ delay: i * 0.06 }}
      >
        <article className={`${shell} relative flex h-full flex-col overflow-hidden p-4 ${editing ? vsfEditorRemovePadCard : ""}`}>
          <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
          {featured ? (
            <span className="absolute -right-1 top-3 z-10 rotate-3 rounded-md bg-[#38BDF8] px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-[0.14em] text-white">
              <EditableText
                as="span"
                blockId={block.id}
                path="badgeLabel"
                value={popularLabel}
                placeholder={vsfMostPopularLabel(locale)}
                ariaLabel="Featured demo badge"
              />
            </span>
          ) : null}
          <div className="relative mb-3 overflow-hidden rounded-[18px]">
            <EditableMediaSlot
              blockId={block.id}
              slot="vsf.demo.card"
              label={`Demo ${i + 1} image`}
              src={it.imageUrl?.trim() || null}
              alt=""
              loading="lazy"
              className="w-full"
              objectFit={it.imageObjectFit}
              objectPosition={it.imageObjectPosition}
              urlPath={`items.${i}.imageUrl`}
              imageIdPath={`items.${i}.imageTenantImageId`}
              fitPath={`items.${i}.imageObjectFit`}
              positionPath={`items.${i}.imageObjectPosition`}
              currentImageId={it.imageTenantImageId}
            />
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-[#111827]/80 px-2 py-1 font-display text-[10px] font-extrabold uppercase tracking-wide text-white">
              <Play className="h-3 w-3 text-[#FACC15]" aria-hidden />
              <EditableText
                as="span"
                blockId={block.id}
                path={`items.${i}.icon`}
                value={it.icon?.trim() || demoBadgeDefault}
                placeholder={demoBadgeDefault}
                ariaLabel={`Demo ${i + 1} badge`}
              />
            </span>
          </div>
          {editing ? (
          <EditableText
            as="h3"
            blockId={block.id}
            path={`items.${i}.title`}
            value={it.title}
            placeholder="Pack title"
            ariaLabel={`Demo ${i + 1} title`}
            className={`${vsfH3} text-[#111827]`}
          />
          ) : (
            <h3 className={`${vsfH3} text-[#111827]`}>{displayTitle}</h3>
          )}
          {editing ? (
            <EditableText
              as="p"
              blockId={block.id}
              path={`items.${i}.body`}
              value={it.body}
              multiline
              placeholder={"Price line\nDetails (one per line)"}
              ariaLabel={`Demo ${i + 1} details`}
              className="mt-1 whitespace-pre-wrap text-sm text-[#1E293B]/75"
              style={{ lineHeight: leading }}
            />
          ) : detail ? (
            <p className="mt-1 text-sm text-[#1E293B]/75" style={{ lineHeight: leading }}>
              {detail}
            </p>
          ) : null}
          {!editing && price ? (
            <p className="mt-3 font-display text-[1.5rem] font-black tabular-nums text-[#F97316]">
              {price}
            </p>
          ) : null}
          {!editing && compare ? (
            <p className="text-sm font-semibold text-[#1E293B]/55 line-through">{compare}</p>
          ) : null}
          {!editing && bullets.length > 0 ? (
            <ul className="mt-3 space-y-1.5 text-sm text-[#1E293B]/82">
              {bullets.map((b) => (
                <li key={b} className="flex gap-2">
                  <span className="text-[#38BDF8]">✓</span>
                  {b}
                </li>
              ))}
            </ul>
          ) : null}
          <a
            href={href}
            className={`${featured ? vsfCtaOrder : vsfCtaOrder} mt-4`}
            onMouseDown={handlePackOrderMouseDown}
            onClick={handlePackOrderClick(i, it)}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="ctaLabel"
              value={ctaLabel}
              placeholder={packCtaDefault}
              ariaLabel="Demo pack CTA"
            />
          </a>
        </article>
      </motion.li>
    );
  };

  return (
    <VsfSectionShell tone="canvas" breath id="lp-demo-showcase-anchor">
      <div data-maslama-vc="demo-showcase">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${vsfChapter} justify-center`}>
            <Play className="h-3.5 w-3.5" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={block.sectionEyebrow?.trim() || vsfSectionEyebrow(locale, "demo-showcase")}
              placeholder={vsfSectionEyebrow(locale, "demo-showcase")}
              ariaLabel="Demo showcase section eyebrow"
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
              ariaLabel="Demo showcase heading"
              className={`${vsfH2} mt-3 text-[#111827]`}
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.08 }}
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
              ariaLabel="Demo showcase subheading"
              className="mt-3 text-[#1E293B]/75"
              style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
            />
          ) : null}
        </div>

        {!forceGrid ? (
          <>
            <ul
              className={`mt-10 flex gap-4 overflow-x-auto pb-2 ${forceRail ? "" : "md:hidden"} snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
            >
              {packRows.map((i) => card(i))}
            </ul>
            <p className={`mt-3 text-center font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#F97316] ${forceRail ? "" : "md:hidden"}`}>
              <EditableText
                as="span"
                blockId={block.id}
                path="sectionLabel"
                value={swipeHint}
                placeholder={swipeHintDefault}
                ariaLabel="Swipe hint"
              />
            </p>
          </>
        ) : null}

        <ul
          className={`mt-10 grid gap-5 ${forceRail ? "hidden" : forceGrid ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "hidden md:grid md:grid-cols-2 lg:grid-cols-3"}`}
        >
          {packRows.map((i) => card(i))}
        </ul>

        {productDrivesPackVariants(product) ? null : (
        <div className="mt-4 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ title: "New demo pack", body: "৳0\nDetails" }}
            label="Add demo"
          />
        </div>
        )}
      </div>
    </VsfSectionShell>
  );
}
