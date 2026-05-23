"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { lbcBody, lbcCtaPrimary, lbcH2 } from "./lbc-layout";
import { LbcSectionShell } from "./LbcSectionShell";
import { lbcCheckoutHref } from "./lbc-utils";

type Block = Extract<LandingBlock, { type: "cta" }>;

export function LbcAtelierClose({
  block,
  checkoutAnchorId,
  locale,
}: {
  block: Block;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
}) {
  const href = lbcCheckoutHref(checkoutAnchorId);
  const label =
    block.ctaLabel?.trim() ||
    (locale === "bn" ? "কনসিয়ার্জের সাথে কথা বলুন" : "Speak with concierge");

  return (
    <LbcSectionShell tone="canvas" compact>
      <div
        className="border border-[var(--lp-border)]/40 bg-[color-mix(in_srgb,var(--lp-surface)_50%,transparent)] px-8 py-12 text-center sm:px-12 sm:py-16"
        data-maslama-vc="atelier-close"
      >
        {block.heading ? <h2 className={lbcH2}>{block.heading}</h2> : null}
        {block.body ? <p className={`${lbcBody} mx-auto mt-4 max-w-md`}>{block.body}</p> : null}
        <a href={href} className={`${lbcCtaPrimary} mt-8`}>
          {label}
        </a>
      </div>
    </LbcSectionShell>
  );
}
