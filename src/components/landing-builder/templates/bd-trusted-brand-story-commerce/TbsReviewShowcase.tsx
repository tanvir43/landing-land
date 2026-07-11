"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle, Star, BadgeCheck } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { TbsSectionShell } from "./TbsSectionShell";
import { tbsChapter, tbsChatCard, tbsH2 } from "./tbs-layout";
import { tbsAnimateEntrance, tbsLeadingVar, tbsSectionEyebrow } from "./tbs-utils";

type Block = Extract<LandingBlock, { type: "testimonials" }>;

function Stars({ n }: { n: number }) {
  const filled = Math.min(5, Math.max(0, Math.round(n)));
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${filled} of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3 w-3 ${
            i < filled ? "fill-[#F59E0B] text-[#F59E0B]" : "fill-transparent text-[#D6D3D1]"
          }`}
          aria-hidden
        />
      ))}
    </span>
  );
}

/**
 * Messenger-style review thread — visually distinct from BOCE's large photo proof wall.
 */
export function TbsReviewShowcase({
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
  const editing = Boolean(useEditController());
  const animate = tbsAnimateEntrance(preview, reduced, previewViewport);
  const leading = tbsLeadingVar(locale);
  const items = block.items.filter((it) => it.name?.trim() || it.body?.trim() || editing);
  if (items.length === 0 && !editing) return null;

  const whatsappPromptDefault =
    locale === "bn"
      ? "আরো রিভিউ ও ছবি দেখতে চান? আমাদের WhatsApp-এ লিখুন।"
      : "Want more buyer photos and reviews? Message us on WhatsApp.";
  const whatsappCtaDefault = locale === "bn" ? "WhatsApp এ দেখুন" : "View on WhatsApp";
  const verifiedDefault = locale === "bn" ? "ভেরিফায়েড" : "Verified";
  const messengerDefault =
    locale === "bn" ? "Messenger · ক্রেতার বার্তা" : "Messenger · buyer message";

  return (
    <TbsSectionShell tone="cream" breath>
      <div data-maslama-vc="customer-reviews">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className={tbsChapter}>
              <MessageCircle className="h-3.5 w-3.5" aria-hidden />
              <EditableText
                as="span"
                blockId={block.id}
                path="sectionEyebrow"
                value={
                  block.sectionEyebrow?.trim() ||
                  tbsSectionEyebrow(locale, "customer-reviews")
                }
                placeholder={tbsSectionEyebrow(locale, "customer-reviews")}
                ariaLabel="Reviews section eyebrow"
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
                ariaLabel="Reviews heading"
                className={`${tbsH2} mt-3`}
                style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
              />
            ) : null}
          </div>
          {block.asideCaption?.trim() || editing ? (
            <EditableText
              as="p"
              blockId={block.id}
              path="asideCaption"
              value={block.asideCaption}
              hideWhenEmpty={!editing}
              placeholder={locale === "bn" ? "ক্যাপশন" : "Caption"}
              ariaLabel="Reviews aside caption"
              className="text-[12px] font-medium text-[#78716C] sm:text-right"
            />
          ) : null}
        </div>

        <ul
          className="mt-8 flex gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5"
          aria-label={locale === "bn" ? "ক্রেতার মেসেজ" : "Buyer messages"}
        >
          {block.items.map((review, i) => (
            <MessengerBubble
              key={i}
              blockId={block.id}
              review={review}
              index={i}
              leading={leading}
              animate={animate}
              editing={editing}
              verifiedDefault={verifiedDefault}
              messengerDefault={messengerDefault}
              verifiedLabel={block.sectionLabel?.trim() || verifiedDefault}
              messengerLabel={
                (block as Block & { footerNote?: string }).footerNote?.trim() ||
                messengerDefault
              }
            />
          ))}
        </ul>

        <div className="mt-4 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ name: "Customer", body: "Review text", rating: 5 }}
            label="Add review"
          />
        </div>

        <div className="mt-8 flex flex-col items-center gap-3 rounded-[20px] border border-[color-mix(in_srgb,#166534_12%,#E7E5E4)] bg-[#FEFCE8] px-4 py-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <EditableText
            as="p"
            blockId={block.id}
            path="subheading"
            value={block.subheading?.trim() || whatsappPromptDefault}
            placeholder={whatsappPromptDefault}
            ariaLabel="WhatsApp prompt"
            className="text-[12.5px] font-medium text-[#57534E]"
          />
          <span className="inline-flex items-center gap-2 rounded-full bg-[#166534] px-4 py-2.5 font-[family-name:var(--lp-font-display)] text-[12px] font-semibold text-white shadow-[0_10px_22px_-8px_rgba(22,101,52,0.45)]">
            <MessageCircle className="h-4 w-4" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="ctaLabel"
              value={block.ctaLabel?.trim() || whatsappCtaDefault}
              placeholder={whatsappCtaDefault}
              ariaLabel="WhatsApp CTA"
            />
          </span>
        </div>
      </div>
    </TbsSectionShell>
  );
}

function MessengerBubble({
  blockId,
  review,
  index,
  leading,
  animate,
  editing,
  verifiedDefault,
  messengerDefault,
  verifiedLabel,
  messengerLabel,
}: {
  blockId: string;
  review: Extract<LandingBlock, { type: "testimonials" }>["items"][number];
  index: number;
  leading: string;
  animate: boolean;
  editing: boolean;
  verifiedDefault: string;
  messengerDefault: string;
  verifiedLabel: string;
  messengerLabel: string;
}) {
  const rating = review.rating ?? 5;
  const initial = review.name?.trim().charAt(0).toUpperCase() || "?";
  const hasImage = Boolean(review.imageUrl?.trim());

  if (!editing && !review.name?.trim() && !review.body?.trim()) return null;

  return (
    <motion.li
      className={`${tbsChatCard} relative w-[min(88vw,19rem)] shrink-0 p-4 sm:w-[18.5rem]`}
      initial={animate ? { opacity: 0, x: 16 } : false}
      whileInView={animate ? { opacity: 1, x: 0 } : undefined}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease: "easeOut", delay: index * 0.06 }}
    >
      <RemoveItemButton blockId={blockId} arrayPath="items" index={index} />
      {(hasImage || editing) ? (
        <EditableMediaSlot
          blockId={blockId}
          slot="tbs.proof.review"
          label={`Review ${index + 1} image`}
          src={review.imageUrl?.trim() || null}
          alt=""
          loading="lazy"
          className="mb-3 w-full"
          urlPath={`items.${index}.imageUrl`}
          imageIdPath={`items.${index}.imageTenantImageId`}
          currentImageId={review.imageTenantImageId}
        />
      ) : null}
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#166534] font-[family-name:var(--lp-font-display)] text-sm font-bold text-white">
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <EditableText
              as="span"
              blockId={blockId}
              path={`items.${index}.name`}
              value={review.name}
              hideWhenEmpty={!editing}
              placeholder="Name"
              ariaLabel={`Review ${index + 1} name`}
              className="font-[family-name:var(--lp-font-display)] text-[13px] font-bold text-[#1C1917]"
            />
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#166534]">
              <BadgeCheck className="h-3 w-3" aria-hidden />
              <EditableText
                as="span"
                blockId={blockId}
                path="sectionLabel"
                value={verifiedLabel}
                placeholder={verifiedDefault}
                ariaLabel="Verified badge"
              />
            </span>
          </div>
          <div className="mt-1">
            <Stars n={rating} />
          </div>
          <EditableText
            as="p"
            blockId={blockId}
            path={`items.${index}.body`}
            value={review.body}
            hideWhenEmpty={!editing}
            multiline
            placeholder="Review text"
            ariaLabel={`Review ${index + 1} body`}
            className="mt-3 text-[#44403C]"
            style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
          />
          <p className="mt-2 text-[10.5px] font-medium text-[#A8A29E]">
            <EditableText
              as="span"
              blockId={blockId}
              path="footerNote"
              value={messengerLabel}
              placeholder={messengerDefault}
              ariaLabel="Messenger caption"
            />
          </p>
        </div>
      </div>
    </motion.li>
  );
}
