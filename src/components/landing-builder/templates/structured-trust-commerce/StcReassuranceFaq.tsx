"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { ChevronDown } from "lucide-react";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { stcFrame, stcGutter, stcMax } from "./stc-layout";
import { StcSectionShell } from "./StcSectionShell";
import { stcCommercialIndex } from "./stc-utils";

type Block = Extract<LandingBlock, { type: "faq" }>;

/**
 * FAQ — framed details accordion; calm reassurance tone for BD COD / authenticity Qs.
 */
export function StcReassuranceFaq({ block, locale }: { block: Block; locale: LandingThemeLocale }) {
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const items = block.items;
  const ctrl = useEditController();
  const editing = Boolean(ctrl);

  if (!items.length && !editing) return null;

  const faqLabel = locale === "bn" ? "প্রশ্ন" : "FAQ";

  return (
    <StcSectionShell tone="canvas">
      <div className={`${stcMax} ${stcGutter}`}>
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-display text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--lp-accent)]">
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionLabel"
              value={block.sectionLabel?.trim() || stcCommercialIndex(locale, 3)}
              placeholder={stcCommercialIndex(locale, 3)}
              ariaLabel="Section index"
              className="text-[var(--lp-muted)]"
            />
            <span className="mx-2 text-[var(--lp-border)]" aria-hidden>
              /
            </span>
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={block.sectionEyebrow?.trim() || faqLabel}
              placeholder={faqLabel}
              ariaLabel="Section tag"
            />
          </p>
          <EditableText
            as="h2"
            blockId={block.id}
            path="heading"
            value={block.heading}
            hideWhenEmpty
            placeholder="FAQ heading"
            ariaLabel="FAQ heading"
            className="mt-3 font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl"
            style={{ lineHeight: locale === "bn" ? 1.22 : 1.12 }}
          />
        </div>

        <div
          className={`${stcFrame} mx-auto mt-10 max-w-3xl border-[var(--lp-border)] bg-[var(--lp-surface)] p-1  sm:mt-12`}
        >
          <div className="space-y-1 p-3 sm:p-4">
            {items.map((item, i) => (
              <details
                key={i}
                className="group relative rounded-[var(--lp-radius-md)] border border-[var(--lp-border)]/80 bg-[var(--lp-bg)]/50 open:border-[var(--lp-accent)]/25 open:bg-[var(--lp-surface)]"
              >
                <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 px-4 py-3.5 font-display text-sm font-semibold text-[var(--lp-text)] sm:text-base [&::-webkit-details-marker]:hidden">
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path={`items.${i}.q`}
                    value={item.q}
                    placeholder="Question"
                    ariaLabel={`FAQ ${i + 1} question`}
                    className="min-w-0 flex-1 text-left"
                  />
                  <ChevronDown
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--lp-accent)] transition-transform group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <EditableText
                  as="p"
                  blockId={block.id}
                  path={`items.${i}.a`}
                  value={item.a}
                  multiline
                  placeholder="Answer"
                  ariaLabel={`FAQ ${i + 1} answer`}
                  className="border-t border-[var(--lp-border)]/60 px-4 pb-4 pt-3 text-[var(--lp-muted)]"
                  style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
                />
              </details>
            ))}
          </div>
        </div>
        {editing ? (
          <div className="mt-6 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="items"
              item={{ q: "New question?", a: "Answer." }}
              label="Add question"
            />
          </div>
        ) : null}
      </div>
    </StcSectionShell>
  );
}
