"use client";

import { useCallback, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import { EbcSectionShell } from "./EbcSectionShell";
import { ebcLeadingVar, ebcPreferCompactLayout } from "./ebc-utils";

type Block = Extract<LandingBlock, { type: "faq" }>;

function initialOpenIndex(previewViewport?: "mobile" | "desktop"): number | null {
  if (ebcPreferCompactLayout(previewViewport)) return 0;
  if (typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches) {
    return 0;
  }
  return null;
}

type FaqRowProps = {
  blockId: string;
  index: number;
  id: string;
  q: string;
  a: string;
  open: boolean;
  onToggle: () => void;
  leading: string;
};

function FaqRow({ blockId, index, id, q, a, open, onToggle, leading }: FaqRowProps) {
  const panelId = `${id}-panel`;
  const buttonId = `${id}-button`;

  return (
    <div
      className={`relative rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-surface)] transition-colors ${
        open ? "border-[var(--lp-primary)]/30 shadow-sm" : ""
      }`}
    >
      <RemoveItemButton blockId={blockId} arrayPath="items" index={index} />
      <h3 className="m-0">
        <button
          id={buttonId}
          type="button"
          className="flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3.5 text-left font-semibold text-[var(--lp-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lp-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--lp-surface)] sm:px-5 sm:py-4"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <EditableText
            as="span"
            blockId={blockId}
            path={`items.${index}.q`}
            value={q}
            placeholder="Question"
            ariaLabel={`FAQ ${index + 1} question`}
            className="min-w-0 flex-1 break-words text-sm sm:text-base"
          />
          <ChevronDown
            className={`mt-0.5 h-4 w-4 shrink-0 text-[var(--lp-primary)] transition-transform ${
              open ? "rotate-180" : ""
            }`}
            aria-hidden
          />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        hidden={!open}
        className={open ? "border-t border-[var(--lp-border)]/70" : ""}
      >
        {open ? (
          <EditableText
            as="p"
            blockId={blockId}
            path={`items.${index}.a`}
            value={a}
            multiline
            placeholder="Answer"
            ariaLabel={`FAQ ${index + 1} answer`}
            className="break-words px-4 pb-4 pt-3 text-sm text-[var(--lp-muted)] sm:px-5 sm:text-base"
            style={{ lineHeight: leading }}
          />
        ) : null}
      </div>
    </div>
  );
}

type EbcFaqProps = {
  block: Block;
  locale: LandingThemeLocale;
  toneIndex: number;
  previewViewport?: "mobile" | "desktop";
};

/**
 * S8 — FAQ accordion from the `faq` block in `LandingPage.blocks`.
 * First item opens by default on mobile viewports.
 */
export function EbcFaq({ block, locale, toneIndex, previewViewport }: EbcFaqProps) {
  const items = block.items;
  const editing = Boolean(useEditController());
  const [openIdx, setOpenIdx] = useState<number | null>(() => initialOpenIndex(previewViewport));
  const leading = ebcLeadingVar(locale);

  const toggle = useCallback((index: number) => {
    setOpenIdx((current) => (current === index ? null : index));
  }, []);

  if (!items.length && !editing) return null;

  return (
    <EbcSectionShell toneIndex={toneIndex}>
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6" data-maslama-vc="faq">
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="FAQ heading"
          ariaLabel="FAQ heading"
          className="text-xl font-semibold text-[var(--lp-text)] sm:text-2xl"
          style={{ lineHeight: leading }}
        />

        <div
          className={`space-y-2 sm:space-y-3 ${block.heading?.trim() ? "mt-6 sm:mt-8" : ""}`}
          role="list"
          aria-label={locale === "bn" ? "প্রশ্নোত্তর" : "Frequently asked questions"}
        >
          {items.map((item, i) => (
            <div key={i} role="listitem">
              <FaqRow
                blockId={block.id}
                index={i}
                id={`ebc-faq-${i}`}
                q={item.q}
                a={item.a}
                open={openIdx === i}
                onToggle={() => toggle(i)}
                leading={leading}
              />
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ q: "New question?", a: "Answer." }}
            label="Add question"
          />
        </div>
      </div>
    </EbcSectionShell>
  );
}
