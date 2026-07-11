"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { LandingSettings } from "@/components/landing/types";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { stcGutter, stcMax } from "./stc-layout";

type Block = Extract<LandingBlock, { type: "cta" }>;

function checkoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

/**
 * Trust footer CTA — flat panel, primary scroll-to-checkout + outline WhatsApp.
 */
export function StcTrustFooterCta({
  block,
  settings,
  checkoutAnchorId,
  locale,
}: {
  block: Block;
  settings: LandingSettings;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
}) {
  const waDigits = settings.whatsappNumber.replace(/\D/g, "");
  const waHref = `https://wa.me/${waDigits}`;
  const checkoutLink = checkoutHref(checkoutAnchorId);
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const orderLabel = locale === "bn" ? "নিরাপদে অর্ডার করুন" : "Order securely";

  return (
    <section className="border-t border-[var(--lp-border)]/70 bg-[var(--lp-surface-alt)]/50 py-14 sm:py-16 md:py-20">
      <div className={`${stcMax} ${stcGutter}`}>
        <div className="mx-auto max-w-2xl text-center">
          <EditableText
            as="h2"
            blockId={block.id}
            path="heading"
            value={block.heading}
            placeholder="CTA heading"
            ariaLabel="CTA heading"
            className="font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl"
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
            className="mt-4 text-[var(--lp-muted)]"
            style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
          />
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
            <a
              href={checkoutLink}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[var(--lp-radius-md)] bg-[var(--lp-conversion-cta-bg)] px-6 py-3 text-sm font-semibold text-[var(--lp-conversion-cta-text)] transition hover:opacity-95"
            >
              {orderLabel}
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-6 py-3 text-sm font-semibold text-[var(--lp-text)] transition hover:bg-[var(--lp-bg)]"
            >
              <EditableText
                as="span"
                blockId={block.id}
                path="ctaLabel"
                value={block.ctaLabel}
                placeholder="WhatsApp CTA"
                ariaLabel="WhatsApp button label"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
