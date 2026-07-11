"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";

type BulletBlock = Extract<LandingBlock, { type: "bullet-list" }>;

export function MfcQuickBenefits({
  block,
  previewViewport,
}: {
  block: BulletBlock;
  /** Matches narrow mobile preview frame when the browser viewport is wide (see `MfcHero`). */
  previewViewport?: "mobile" | "desktop";
}) {
  const benefitsGridClass =
    previewViewport === "mobile"
      ? "grid grid-cols-1 gap-2"
      : "grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-2";

  return (
    <div className="mx-auto min-w-0 max-w-6xl px-4 sm:px-6">
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Section heading"
        ariaLabel="Benefits heading"
        className="mb-3 break-words font-display font-bold tracking-tight text-[var(--lp-text)]"
        style={{ fontSize: "var(--lp-text-lg)" }}
      />
      <ul className={benefitsGridClass}>
        {block.items.map((line, i) => (
          <li key={i} className="flex gap-2.5 text-sm leading-snug text-[var(--lp-text)]">
            <span
              className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--lp-primary)] text-[10px] font-bold text-[var(--lp-primary)]"
              aria-hidden
            >
              ✓
            </span>
            <EditableText
              as="span"
              blockId={block.id}
              path={`items.${i}`}
              value={line}
              placeholder="Benefit"
              ariaLabel={`Benefit ${i + 1}`}
              className="min-w-0 break-normal"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
