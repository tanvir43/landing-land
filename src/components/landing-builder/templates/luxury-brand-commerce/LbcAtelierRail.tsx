"use client";

import type { LandingProduct } from "@/components/landing/types";
import type { LandingThemeLocale } from "@/lib/landing-blocks";
import { lbcCheckoutHref } from "./lbc-utils";

export function LbcAtelierRail({
  product,
  checkoutAnchorId,
  locale,
  previewViewport,
}: {
  product: LandingProduct;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  if (previewViewport === "desktop") return null;

  const href = lbcCheckoutHref(checkoutAnchorId);
  const label = locale === "bn" ? "অর্ডার সম্পন্ন করুন" : "Complete acquisition";
  const name = product.name?.trim() || (locale === "bn" ? "সিগনেচার পণ্য" : "Signature piece");

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--lp-border)]/60 bg-[color-mix(in_srgb,var(--lp-bg)_92%,transparent)] px-4 py-3 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex max-w-lg items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] uppercase tracking-[0.16em] text-[var(--lp-muted)]">
            {locale === "bn" ? "অ্যাটেলিয়ার" : "Atelier"}
          </p>
          <p className="truncate font-display text-sm font-medium text-[var(--lp-text)]">{name}</p>
        </div>
        <a
          href={href}
          className="inline-flex shrink-0 items-center justify-center border border-transparent bg-[var(--lp-accent)] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--lp-accent-ink)] ring-1 ring-inset ring-[color-mix(in_srgb,var(--lp-primary)_35%,transparent)] shadow-[0_18px_36px_-22px_color-mix(in_srgb,var(--lp-accent)_60%,transparent)]"
        >
          {label}
        </a>
      </div>
    </div>
  );
}
