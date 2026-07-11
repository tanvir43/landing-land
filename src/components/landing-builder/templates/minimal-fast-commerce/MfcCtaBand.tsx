"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { blockCtaButtonStyle } from "@/lib/cta-button-style";
import { EditableText } from "@/components/landing-builder/edit/EditableText";

type CtaBlock = Extract<LandingBlock, { type: "cta" }>;

function checkoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

/** Slim reassurance band — no gradient hero panel. */
export function MfcCtaBand({
  block,
  checkoutAnchorId,
}: {
  block: CtaBlock;
  checkoutAnchorId: string | null;
}) {
  const href = checkoutHref(checkoutAnchorId);
  const btnStyle = blockCtaButtonStyle(block);
  return (
    <div className="mx-auto min-w-0 max-w-6xl px-4 sm:px-6">
      <div className="flex flex-col gap-4 rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-3">
        <div className="min-w-0">
          <EditableText
            as="h2"
            blockId={block.id}
            path="heading"
            value={block.heading}
            placeholder="CTA heading"
            ariaLabel="CTA heading"
            className="break-words font-display text-base font-bold text-[var(--lp-text)] sm:text-lg"
          />
          <EditableText
            as="p"
            blockId={block.id}
            path="body"
            value={block.body}
            hideWhenEmpty
            multiline
            placeholder="Supporting text"
            ariaLabel="CTA supporting text"
            className="mt-1 max-w-xl break-words text-sm text-[var(--lp-muted)]"
          />
        </div>
        <a
          href={href}
          className={`inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[var(--lp-radius-md)] px-5 py-2.5 text-sm font-semibold transition hover:opacity-90 sm:min-w-[10rem] ${
            btnStyle ? "" : "bg-[var(--lp-conversion-cta-bg)] text-[var(--lp-conversion-cta-text)]"
          }`}
          style={btnStyle}
        >
          <EditableText
            as="span"
            blockId={block.id}
            path="ctaLabel"
            value={block.ctaLabel}
            placeholder="Button label"
            ariaLabel="CTA button label"
          />
        </a>
      </div>
    </div>
  );
}
