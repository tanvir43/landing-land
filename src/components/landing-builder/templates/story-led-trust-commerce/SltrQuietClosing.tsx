"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { LandingSettings } from "@/components/landing/types";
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

  return (
    <section className="border-t border-[var(--lp-border)]/70 bg-[var(--lp-surface-alt)]/60 py-14 sm:py-16 md:py-20">
      <div className={`${sltrMax} ${sltrGutter}`}>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl">
            {block.heading}
          </h2>
          {block.body ? (
            <p
              className="mt-4 text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
            >
              {block.body}
            </p>
          ) : null}
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-6 py-3 text-sm font-semibold text-[var(--lp-text)] transition hover:bg-[var(--lp-bg)]"
            >
              {block.ctaLabel}
            </a>
            <a
              href={back}
              className="inline-flex min-h-[44px] items-center justify-center text-sm font-medium text-[var(--lp-muted)] underline decoration-[var(--lp-accent)] decoration-1 underline-offset-[6px] hover:text-[var(--lp-text)]"
            >
              {locale === "bn" ? "অর্ডার ফর্মে ফিরে যান" : "Back to order form"}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
