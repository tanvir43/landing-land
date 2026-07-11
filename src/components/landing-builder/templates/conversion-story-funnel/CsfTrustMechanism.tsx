"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { csfChapter, csfH2 } from "./csf-layout";
import { csfChapterLabel, csfLeadingVar } from "./csf-utils";

type Block = Extract<LandingBlock, { type: "bullet-list" }>;

/**
 * Trust mechanism — concise ingredient/process/system education.
 */
export function CsfTrustMechanism({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  const reduced = useReducedMotion();
  const leading = csfLeadingVar(locale);

  return (
    <motion.div
      className="mx-auto max-w-2xl lg:max-w-3xl"
      initial={reduced ? false : { opacity: 0, y: 12 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
    >
      <EditableText
        as="p"
        blockId={block.id}
        path="sectionLabel"
        value={block.sectionLabel?.trim() || csfChapterLabel(locale, 5)}
        placeholder={csfChapterLabel(locale, 5)}
        ariaLabel="Section step label"
        className={csfChapter}
      />
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Section heading"
        ariaLabel="Trust mechanism heading"
        className={`${csfH2} mt-4`}
        style={{ lineHeight: locale === "bn" ? 1.2 : 1.12 }}
      />
      <ol className="mt-8 space-y-4">
        {block.items.map((item, i) => (
          <li
            key={i}
            className="relative flex gap-4 rounded-[var(--lp-radius-md)] border border-[var(--lp-border)]/80 bg-[var(--lp-bg)]/60 p-4 sm:p-5"
          >
            <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--lp-primary)]/10 font-display text-sm font-semibold text-[var(--lp-primary)]"
              aria-hidden
            >
              {i + 1}
            </span>
            <EditableText
              as="p"
              blockId={block.id}
              path={`items.${i}`}
              value={item}
              multiline
              placeholder="Trust point"
              ariaLabel={`Trust point ${i + 1}`}
              className="min-w-0 flex-1 text-sm leading-relaxed text-[var(--lp-text)] sm:text-base"
              style={{ lineHeight: leading }}
            />
          </li>
        ))}
      </ol>
      <div className="mt-6 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item="New trust point"
          label="Add point"
        />
      </div>
    </motion.div>
  );
}
