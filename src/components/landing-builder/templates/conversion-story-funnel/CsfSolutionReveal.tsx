"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { EditableImageCaption } from "@/components/landing-builder/edit/EditableImageCaption";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import { csfBody, csfChapter, csfCtaPrimary, csfH2, csfLead } from "./csf-layout";
import {
  csfChapterLabel,
  csfCheckoutHref,
  csfLeadingVar,
  csfSolutionEyebrow,
  csfSplitBody,
} from "./csf-utils";

type Block = Extract<LandingBlock, { type: "image-text"; body: string }>;

/**
 * Solution reveal — product becomes hero; confidence-building presentation.
 */
export function CsfSolutionReveal({
  block,
  checkoutAnchorId,
  locale,
}: {
  block: Block;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
}) {
  const reduced = useReducedMotion();
  const leading = csfLeadingVar(locale);
  const editing = Boolean(useEditController());
  const { lead, rest } = csfSplitBody(block.body);
  const href = csfCheckoutHref(checkoutAnchorId);
  const cta = locale === "bn" ? "এই পণ্য অর্ডার করুন" : "Order this product";

  return (
    <div className="grid min-w-0 grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
      <motion.div
        className="order-2 lg:order-1"
        initial={reduced ? false : { opacity: 0, scale: 0.98 }}
        whileInView={reduced ? undefined : { opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-6%" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-accent)]/25 bg-[var(--lp-surface)] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.2)]">
          <EditableMediaSlot
            blockId={block.id}
            slot="csf.solution.product"
            label="Solution product image"
            src={block.imageUrl?.trim() || null}
            alt=""
            loading="lazy"
            className="w-full"
            objectFit={block.imageObjectFit}
            objectPosition={block.imageObjectPosition}
            urlPath="imageUrl"
            imageIdPath="imageTenantImageId"
            fitPath="imageObjectFit"
            positionPath="imageObjectPosition"
            currentImageId={block.imageTenantImageId}
          />
        </div>
        <EditableImageCaption
          block={block}
          placeholder={locale === "bn" ? "ছবির ক্যাপশন (ঐচ্ছিক)" : "Image caption (optional)"}
          className="mt-3 text-center text-xs text-[var(--lp-muted)] lg:text-left"
        />
      </motion.div>

      <motion.div
        className="order-1 lg:order-2"
        initial={reduced ? false : { opacity: 0, y: 14 }}
        whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-8%" }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <EditableText
          as="p"
          blockId={block.id}
          path="sectionLabel"
          value={block.sectionLabel?.trim() || csfChapterLabel(locale, 3)}
          placeholder={csfChapterLabel(locale, 3)}
          ariaLabel="Section step label"
          className={csfChapter}
        />
        <EditableText
          as="p"
          blockId={block.id}
          path="sectionEyebrow"
          value={block.sectionEyebrow?.trim() || csfSolutionEyebrow(locale)}
          placeholder={csfSolutionEyebrow(locale)}
          ariaLabel="Section eyebrow"
          className="mt-2 font-display text-sm font-semibold text-[var(--lp-primary)]"
        />
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Section heading"
          ariaLabel="Solution heading"
          className={`${csfH2} mt-4`}
          style={{ lineHeight: locale === "bn" ? 1.2 : 1.12 }}
        />
        {editing ? (
          <EditableText
            as="div"
            blockId={block.id}
            path="body"
            value={block.body}
            multiline
            placeholder="Body copy (blank line separates lead paragraph)"
            ariaLabel="Solution body"
            className={`${csfLead} mt-5 whitespace-pre-wrap`}
            style={{ lineHeight: leading }}
          />
        ) : (
          <>
            {lead ? (
              <p className={`${csfLead} mt-5`} style={{ lineHeight: leading }}>
                {lead}
              </p>
            ) : null}
            {rest ? (
              <p className={`${csfBody} mt-4`} style={{ lineHeight: leading }}>
                {rest}
              </p>
            ) : null}
          </>
        )}
        <a href={href} className={`${csfCtaPrimary} mt-8`}>
          {cta}
        </a>
      </motion.div>
    </div>
  );
}
