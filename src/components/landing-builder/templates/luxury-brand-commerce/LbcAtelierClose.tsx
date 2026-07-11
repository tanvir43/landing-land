"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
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
  const defaultLabel =
    locale === "bn" ? "কনসিয়ার্জের সাথে কথা বলুন" : "Speak with concierge";

  return (
    <LbcSectionShell tone="canvas" compact>
      <div
        className="border border-[var(--lp-border)]/40 bg-[color-mix(in_srgb,var(--lp-surface)_50%,transparent)] px-8 py-12 text-center sm:px-12 sm:py-16"
        data-maslama-vc="atelier-close"
      >
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Closing heading"
          ariaLabel="Atelier close heading"
          className={lbcH2}
        />
        <EditableText
          as="p"
          blockId={block.id}
          path="body"
          value={block.body}
          hideWhenEmpty
          multiline
          placeholder="Closing message"
          ariaLabel="Atelier close body"
          className={`${lbcBody} mx-auto mt-4 max-w-md`}
        />
        <a href={href} className={`${lbcCtaPrimary} mt-8`}>
          <EditableText
            as="span"
            blockId={block.id}
            path="ctaLabel"
            value={block.ctaLabel}
            placeholder={defaultLabel}
            ariaLabel="Atelier close button label"
          />
        </a>
      </div>
    </LbcSectionShell>
  );
}
