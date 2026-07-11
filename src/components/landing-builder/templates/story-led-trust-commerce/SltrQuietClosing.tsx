"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { LandingSettings } from "@/components/landing/types";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { sltrGutter, sltrMax } from "./sltr-layout";

type Block = Extract<LandingBlock, { type: "cta" }>;

function checkoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

/**
 * Final reassurance — no gradient panel; WhatsApp-forward, optional return to checkout.
 */
export function SltrQuietClosing({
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
  const back = checkoutHref(checkoutAnchorId);
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const backDefault =
    locale === "bn" ? "অর্ডার ফর্মে ফিরে যান" : "Back to order form";

  return (
    <section className="border-t border-[var(--lp-border)]/70 bg-[var(--lp-surface-alt)]/60 py-14 sm:py-16 md:py-20">
      <div className={`${sltrMax} ${sltrGutter}`}>
        <div className="mx-auto max-w-2xl text-center">
          <EditableText
            as="h2"
            blockId={block.id}
            path="heading"
            value={block.heading}
            placeholder="Closing heading"
            ariaLabel="Closing heading"
            className="font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl"
          />
          <EditableText
            as="p"
            blockId={block.id}
            path="body"
            value={block.body}
            hideWhenEmpty
            multiline
            placeholder="Closing body"
            ariaLabel="Closing body"
            className="mt-4 text-[var(--lp-muted)]"
            style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
          />
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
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
                ariaLabel="Closing CTA label"
              />
            </a>
            <a
              href={back}
              className="inline-flex min-h-[44px] items-center justify-center text-sm font-medium text-[var(--lp-muted)] underline decoration-[var(--lp-accent)] decoration-1 underline-offset-[6px] hover:text-[var(--lp-text)]"
            >
              <EditableText
                as="span"
                blockId={block.id}
                path="secondaryCtaLabel"
                value={block.secondaryCtaLabel}
                placeholder={backDefault}
                ariaLabel="Secondary link label"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
