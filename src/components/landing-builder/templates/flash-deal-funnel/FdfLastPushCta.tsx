"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { blockCtaButtonStyle } from "@/lib/cta-button-style";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import { fdfLastBandBottomMobile, fdfPadX } from "./fdf-layout";

type CtaBlock = Extract<LandingBlock, { type: "cta" }>;

function checkoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

export function FdfLastPushCta({
  block,
  checkoutAnchorId,
}: {
  block: CtaBlock;
  checkoutAnchorId: string | null;
}) {
  const editing = Boolean(useEditController());
  const href = checkoutHref(checkoutAnchorId);
  const btnStyle = blockCtaButtonStyle(block);

  return (
    <div className={`mx-auto w-full min-w-0 max-w-6xl ${fdfPadX} pt-2 ${fdfLastBandBottomMobile} md:pb-10`}>
      <div className="flex flex-col gap-4 rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0">
          <EditableText
            as="h2"
            blockId={block.id}
            path="heading"
            value={block.heading}
            placeholder="CTA heading"
            ariaLabel="Last push heading"
            className="break-words font-display text-base font-semibold text-[var(--lp-text)] sm:text-lg"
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
              ariaLabel="Last push body"
              className="mt-2 max-w-xl break-words text-sm leading-relaxed text-[var(--lp-muted)]"
            />
          ) : null}
        </div>
        <div className="shrink-0 sm:pl-4">
          <a
            href={href}
            className={`inline-flex min-h-[48px] w-full items-center justify-center rounded-[var(--lp-radius-md)] px-6 py-3 text-sm font-semibold transition hover:opacity-95 sm:w-auto sm:min-w-[10.5rem] ${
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
              ariaLabel="Last push button label"
            />
          </a>
        </div>
      </div>
    </div>
  );
}
