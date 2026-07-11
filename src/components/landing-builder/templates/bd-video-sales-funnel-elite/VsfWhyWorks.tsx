"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Zap } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { VsfSectionShell } from "./VsfSectionShell";
import { vsfCardDark, vsfChapter, vsfEditorRemovePadCard, vsfH2 } from "./vsf-layout";
import { vsfLeadingVar, vsfRevealOnScroll, vsfSectionEyebrow } from "./vsf-utils";

type Block = Extract<LandingBlock, { type: "bullet-list" }>;

/**
 * Mechanism / trust explanation — stacked proof strips, NOT icon feature grid.
 */
export function VsfWhyWorks({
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
  const reveal = vsfRevealOnScroll(reduced, preview, previewViewport);
  const items = block.items;
  if (items.length === 0) return null;
  const leading = vsfLeadingVar(locale);

  return (
    <VsfSectionShell tone="pulse" breath>
      <div data-maslama-vc="why-works">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${vsfChapter} justify-center text-[#FACC15]`}>
            <Zap className="h-3.5 w-3.5" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={block.sectionEyebrow?.trim() || vsfSectionEyebrow(locale, "why-works")}
              placeholder={vsfSectionEyebrow(locale, "why-works")}
              ariaLabel="Why works section eyebrow"
            />
          </p>
          <EditableText
            as="h2"
            blockId={block.id}
            path="heading"
            value={block.heading}
            hideWhenEmpty
            placeholder="Section heading"
            ariaLabel="Why works heading"
            className={`${vsfH2} mt-3 text-white`}
            style={{ lineHeight: locale === "bn" ? 1.2 : 1.08 }}
          />
        </div>

        <ol className="mt-10 space-y-4">
          {items.map((line, i) => (
            <motion.li
              key={i}
              className={`${vsfCardDark} relative flex gap-4 p-5 sm:p-6 ${i % 2 === 1 ? "lg:ml-10" : "lg:mr-10"} ${editing ? vsfEditorRemovePadCard : ""}`}
              initial={reveal ? { opacity: 0, x: i % 2 ? 20 : -20 } : false}
              whileInView={reveal ? { opacity: 1, x: 0 } : undefined}
              viewport={{ once: true, margin: "-80px" }}
            >
              <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F97316] font-display text-sm font-black text-white">
                {String(i + 1).padStart(2, "0")}
              </span>
              <EditableText
                as="p"
                blockId={block.id}
                path={`items.${i}`}
                value={line}
                multiline
                placeholder="Trust point"
                ariaLabel={`Why works point ${i + 1}`}
                className="min-w-0 flex-1 font-medium text-white/92"
                style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
              />
            </motion.li>
          ))}
        </ol>

        <div className="mt-6 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item="New point"
            label="Add point"
          />
        </div>
      </div>
    </VsfSectionShell>
  );
}
