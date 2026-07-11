"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, MessageCircle, ShoppingBag, Sprout } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { LandingSettings } from "@/components/landing/types";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { BoceSectionShell } from "./BoceSectionShell";
import { boceChapter, boceCtaPrimary, boceCtaSecondary, boceH2 } from "./boce-layout";
import {
  boceAnimateEntrance,
  boceCheckoutHref,
  boceDefaultFinalAssuranceChips,
  boceLeadingVar,
  boceResolveStringList,
  boceSectionEyebrow,
} from "./boce-utils";

type Block = Extract<LandingBlock, { type: "cta" }>;

export function BoceFinalAssurance({
  block,
  settings,
  checkoutAnchorId,
  locale,
  preview,
  previewViewport,
}: {
  block: Block;
  settings: LandingSettings;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const animate = boceAnimateEntrance(preview, reduced, previewViewport);
  const leading = boceLeadingVar(locale);
  const editing = Boolean(useEditController());
  const href = boceCheckoutHref(checkoutAnchorId);
  const waDigits = settings.whatsappNumber.replace(/\D/g, "");
  const waHref = `https://wa.me/${waDigits}`;
  const waLabelDefault = locale === "bn" ? "WhatsApp এ প্রশ্ন করুন" : "Ask on WhatsApp";
  const chips = boceResolveStringList(block.trustChips, boceDefaultFinalAssuranceChips(locale), editing);
  const dotColors = ["bg-[var(--lp-primary)]", "bg-[var(--lp-accent)]", "bg-[var(--lp-primary)]"] as const;

  return (
    <BoceSectionShell tone="glow" breath>
      <motion.div
        className="mx-auto max-w-3xl text-center"
        data-maslama-vc="final-assurance"
        initial={animate ? { opacity: 0, y: 18 } : false}
        whileInView={animate ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      >
        <p className={`${boceChapter} justify-center`}>
          <Sprout className="h-3.5 w-3.5" aria-hidden />
          <EditableText
            as="span"
            blockId={block.id}
            path="sectionEyebrow"
            value={block.sectionEyebrow?.trim() || boceSectionEyebrow(locale, "final-assurance")}
            placeholder={boceSectionEyebrow(locale, "final-assurance")}
            ariaLabel="Final assurance section eyebrow"
          />
        </p>
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          placeholder="CTA heading"
          ariaLabel="Final assurance heading"
          className={`${boceH2} mt-3 text-balance`}
          style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
        />
        {block.body || editing ? (
          <EditableText
            as="p"
            blockId={block.id}
            path="body"
            value={block.body}
            hideWhenEmpty={!editing}
            multiline
            placeholder="Supporting text"
            ariaLabel="Final assurance body"
            className="mx-auto mt-5 max-w-2xl whitespace-pre-wrap text-[var(--lp-muted)]"
            style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
          />
        ) : null}

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <a href={href} className={boceCtaPrimary}>
            <ShoppingBag className="h-4 w-4" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="ctaLabel"
              value={block.ctaLabel}
              placeholder={locale === "bn" ? "এখনই অর্ডার করুন" : "Order now"}
              ariaLabel="Final assurance button label"
            />
            <ArrowRight
              className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className={boceCtaSecondary}
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="secondaryCtaLabel"
              value={block.secondaryCtaLabel?.trim() || waLabelDefault}
              placeholder={waLabelDefault}
              ariaLabel="WhatsApp button label"
            />
          </a>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[var(--lp-muted)]">
          {chips.map(({ value, pathIndex }, i) => (
            <span key={pathIndex} className="relative mr-1 inline-flex items-center gap-1.5">
              {i > 0 ? <span aria-hidden>·</span> : null}
              <RemoveItemButton
                blockId={block.id}
                arrayPath="trustChips"
                index={pathIndex}
                variant="chip"
              />
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full ${dotColors[i % dotColors.length]}`}
                aria-hidden
              />
              <EditableText
                as="span"
                blockId={block.id}
                path={`trustChips.${pathIndex}`}
                value={value}
                placeholder="Assurance chip"
                ariaLabel={`Assurance chip ${pathIndex + 1}`}
                removable={false}
              />
            </span>
          ))}
        </div>
        {editing ? (
          <div className="mt-3 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="trustChips"
              item="Assurance chip"
              label="Add assurance chip"
            />
          </div>
        ) : null}
      </motion.div>
    </BoceSectionShell>
  );
}
