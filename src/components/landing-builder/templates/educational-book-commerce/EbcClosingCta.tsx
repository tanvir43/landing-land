"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EbcSectionShell } from "./EbcSectionShell";
import { ebcCheckoutHref, ebcLeadingVar } from "./ebc-utils";

type Block = Extract<LandingBlock, { type: "cta" }>;

/**
 * Closing CTA band — scrolls to checkout.
 */
export function EbcClosingCta({
  block,
  checkoutAnchorId,
  locale,
  toneIndex,
}: {
  block: Block;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  toneIndex: number;
}) {
  const leading = ebcLeadingVar(locale);
  const href = ebcCheckoutHref(checkoutAnchorId);
  const defaultCta = locale === "bn" ? "এখনই অর্ডার" : "Order now";

  return (
    <EbcSectionShell toneIndex={toneIndex}>
      <div
        className="mx-auto w-full max-w-3xl px-4 text-center sm:px-6"
        data-maslama-vc="closing-cta"
      >
        <div className="rounded-[var(--lp-radius-md)] border border-[color-mix(in_srgb,var(--lp-primary)_22%,var(--lp-border))] bg-[color-mix(in_srgb,var(--lp-primary)_8%,var(--lp-surface))] px-5 py-8 sm:px-8 sm:py-10">
          <EditableText
            as="h2"
            blockId={block.id}
            path="heading"
            value={block.heading}
            placeholder={locale === "bn" ? "আপনার শিশুর পড়া শুরু হোক আজই" : "Start your child's reading journey today"}
            ariaLabel="Closing CTA heading"
            className="text-xl font-semibold text-[var(--lp-text)] sm:text-2xl"
            style={{ lineHeight: leading }}
          />
          <EditableText
            as="p"
            blockId={block.id}
            path="body"
            value={block.body}
            hideWhenEmpty
            multiline
            placeholder={locale === "bn" ? "স্টক সীমিত থাকলে আগে অর্ডার করুন।" : "If stock is limited, order early."}
            ariaLabel="Closing CTA body"
            className="mx-auto mt-3 max-w-xl text-sm text-[var(--lp-muted)] sm:text-base"
            style={{ lineHeight: leading }}
          />
          <a
            href={href}
            className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-[var(--lp-radius-md)] bg-[var(--lp-conversion-cta-bg)] px-6 py-3 text-sm font-semibold text-[var(--lp-conversion-cta-text)] transition hover:opacity-95 sm:w-auto sm:min-w-[11rem]"
          >
            <EditableText
              as="span"
              blockId={block.id}
              path="ctaLabel"
              value={block.ctaLabel}
              placeholder={defaultCta}
              ariaLabel="Closing CTA button label"
            />
          </a>
        </div>
      </div>
    </EbcSectionShell>
  );
}
