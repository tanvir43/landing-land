"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check, MessageCircle, Star, BadgeCheck } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { FspSectionShell } from "./FspSectionShell";
import { fspCardChat, fspChapter, fspH2 } from "./fsp-layout";
import { fspLeadingVar, fspAnimateEntrance, fspSectionEyebrow } from "./fsp-utils";

type Block = Extract<LandingBlock, { type: "testimonials" }>;

/**
 * FSP Customer Reviews Wall — chat-style social proof density.
 *
 * Composition deliberately mimics a Messenger / WhatsApp screenshot
 * feed: rounded asymmetric speech bubbles (tl corner squared), 5-star
 * row, real-photo-first when the review carries an `imageUrl`, and a
 * "Verified" check chip beside the name.
 *
 * Mobile: 2-column dense masonry-ish grid using CSS columns; review
 * heights vary so the wall feels organic, NOT a uniform grid.
 *
 * Desktop: 3-column with the first column slightly offset down so the
 * page rhythm stays asymmetric (echoes the why-buying offset).
 *
 * When a review has `imageUrl`, the renderer shows the photo INSTEAD of
 * the quote text — matching BD F-commerce "shared photo proof" behavior
 * (people screenshot product photos in chats more than they type long
 * praise). Captions stay as the name attribution below the image.
 */
export function FspReviewsWall({
  block,
  locale,
  preview,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const animate = fspAnimateEntrance(preview, reduced, previewViewport);
  const leading = fspLeadingVar(locale);
  const editing = Boolean(useEditController());
  const items = block.items;
  if (items.length === 0 && !editing) return null;

  const asideDefault = locale === "bn" ? "১,২০০+ ভেরিফায়েড রিভিউ" : "1,200+ verified reviews";
  const verifiedReviewDefault = locale === "bn" ? "ভেরিফায়েড রিভিউ" : "Verified review";
  const verifiedOrderDefault = locale === "bn" ? "ভেরিফায়েড অর্ডার" : "Verified order";

  return (
    <FspSectionShell tone="paper" breath id="lp-customer-reviews-anchor">
      <div data-maslama-vc="customer-reviews">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${fspChapter} justify-center`}>
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={block.sectionEyebrow?.trim() || fspSectionEyebrow(locale, "customer-reviews")}
              placeholder={fspSectionEyebrow(locale, "customer-reviews")}
              ariaLabel="Reviews section eyebrow"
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
              ariaLabel="Reviews heading"
              className={`${fspH2} mt-3 text-[#0F172A]`}
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.08 }}
            />
          ) : null}
          {block.asideCaption || editing ? (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#FACC15] px-3 py-1 font-display text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#0F172A]">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
              <EditableText
                as="span"
                blockId={block.id}
                path="asideCaption"
                value={block.asideCaption?.trim() || asideDefault}
                placeholder={asideDefault}
                ariaLabel="Reviews aside caption"
              />
            </p>
          ) : null}
        </div>

        {/* Dense column-flow wall — columns avoid forced uniform heights */}
        <div className="mt-10 columns-1 gap-4 sm:columns-2 sm:gap-5 lg:columns-3 lg:gap-6">
          {items.map((it, i) => (
            <ReviewBubble
              key={i}
              block={block}
              item={it}
              index={i}
              leading={leading}
              animate={animate}
              editing={editing}
              verifiedReviewDefault={verifiedReviewDefault}
              verifiedOrderDefault={verifiedOrderDefault}
              verifiedReviewLabel={block.sectionLabel?.trim() || verifiedReviewDefault}
              verifiedOrderLabel={block.subheading?.trim() || verifiedOrderDefault}
            />
          ))}
        </div>
        {editing ? (
          <div className="mt-6 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="items"
              item={{ name: "Customer", body: "Review text", rating: 5 }}
              label="Add review"
            />
          </div>
        ) : null}
      </div>
    </FspSectionShell>
  );
}

function ReviewBubble({
  block,
  item,
  index,
  leading,
  animate,
  editing,
  verifiedReviewDefault,
  verifiedOrderDefault,
  verifiedReviewLabel,
  verifiedOrderLabel,
}: {
  block: Block;
  item: Block["items"][number];
  index: number;
  leading: string;
  animate: boolean;
  editing: boolean;
  verifiedReviewDefault: string;
  verifiedOrderDefault: string;
  verifiedReviewLabel: string;
  verifiedOrderLabel: string;
}) {
  const rating = Math.max(0, Math.min(5, item.rating ?? 5));
  const hasPhoto = Boolean(item.imageUrl?.trim());
  const accentRot = index % 3 === 0 ? "rotate-[-0.6deg]" : index % 3 === 1 ? "rotate-[0.4deg]" : "";

  return (
    <motion.figure
      className={`${fspCardChat} relative mb-4 inline-block w-full break-inside-avoid overflow-hidden ${accentRot}`}
      initial={animate ? { opacity: 0, y: 18 } : false}
      whileInView={animate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: "easeOut", delay: index * 0.05 }}
    >
      <RemoveItemButton blockId={block.id} arrayPath="items" index={index} />
      <div className="flex items-center gap-2 border-b border-[color-mix(in_srgb,#0F172A_8%,#E5E7EB)] bg-[#FACC15]/12 px-4 py-2.5">
        <MessageCircle className="h-3.5 w-3.5 text-[#F97316]" aria-hidden />
        <span className="font-display text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0F172A]/70">
          <EditableText
            as="span"
            blockId={block.id}
            path="sectionLabel"
            value={verifiedReviewLabel}
            placeholder={verifiedReviewDefault}
            ariaLabel="Verified review badge"
          />
        </span>
        <span className="ml-auto flex items-center gap-0.5" aria-label={`${rating} of 5`}>
          {Array.from({ length: 5 }).map((_, si) => (
            <Star
              key={si}
              className={`h-3.5 w-3.5 ${
                si < rating ? "fill-[#F97316] text-[#F97316]" : "text-[#E5E7EB]"
              }`}
              strokeWidth={si < rating ? 0 : 1.5}
              aria-hidden
            />
          ))}
        </span>
      </div>

      <div className="px-4 py-4 sm:px-5 sm:py-5">
        {hasPhoto || editing ? (
          <EditableMediaSlot
            blockId={block.id}
            slot="fsp.proof.review"
            label={`Review ${index + 1} image`}
            src={item.imageUrl?.trim() || null}
            alt=""
            className="w-full"
            urlPath={`items.${index}.imageUrl`}
            imageIdPath={`items.${index}.imageTenantImageId`}
            currentImageId={item.imageTenantImageId}
          />
        ) : (
          <blockquote
            className="font-display text-[14px] font-semibold text-[#0F172A] sm:text-[14.5px]"
            style={{ lineHeight: leading }}
          >
            &ldquo;
            <EditableText
              as="span"
              blockId={block.id}
              path={`items.${index}.body`}
              value={item.body}
              multiline
              placeholder="Review text"
              ariaLabel={`Review ${index + 1} body`}
            />
            &rdquo;
          </blockquote>
        )}

        <figcaption className="mt-4 flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#EF4444] to-[#F97316] font-display text-[12px] font-black text-white">
            {(item.name?.trim()?.[0] || "?").toUpperCase()}
          </span>
          <span className="min-w-0">
            <EditableText
              as="span"
              blockId={block.id}
              path={`items.${index}.name`}
              value={item.name}
              placeholder="Name"
              ariaLabel={`Review ${index + 1} name`}
              className="block truncate font-display text-[13px] font-extrabold text-[#0F172A]"
            />
            <span className="block text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#64748B]">
              <Check className="-mt-0.5 mr-1 inline-block h-3 w-3 text-[#16A34A]" aria-hidden />
              <EditableText
                as="span"
                blockId={block.id}
                path="subheading"
                value={verifiedOrderLabel}
                placeholder={verifiedOrderDefault}
                ariaLabel="Verified order label"
              />
            </span>
          </span>
        </figcaption>
      </div>
    </motion.figure>
  );
}
