"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { blockCtaButtonStyle } from "@/lib/cta-button-style";
import { fdfLastBandBottomMobile, fdfPadX } from "./fdf-layout";

type CtaBlock = Extract<LandingBlock, { type: "cta" }>;

function checkoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

/** Secondary closure — same primary CTA weight as hero (one dominant action). */
export function FdfLastPushCta({
  block,
  checkoutAnchorId,
}: {
  block: CtaBlock;
  checkoutAnchorId: string | null;
}) {
  const href = checkoutHref(checkoutAnchorId);
  const btnStyle = blockCtaButtonStyle(block);
  return (
    <div className={`mx-auto w-full min-w-0 max-w-6xl ${fdfPadX} pt-2 ${fdfLastBandBottomMobile} md:pb-10`}>
      <div className="flex flex-col gap-4 rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0">
          <h2 className="break-words font-display text-base font-semibold text-[var(--lp-text)] sm:text-lg">{block.heading}</h2>
          {block.body ? (
            <p className="mt-2 max-w-xl break-words text-sm leading-relaxed text-[var(--lp-muted)]">{block.body}</p>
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
            {block.ctaLabel}
          </a>
        </div>
      </div>
    </div>
  );
}
