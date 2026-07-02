"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { LandingProduct } from "@/components/landing/types";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { EbcSectionShell } from "./EbcSectionShell";
import { ebcCheckoutHref, ebcLeadingVar, ebcPreferCompactLayout } from "./ebc-utils";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

function heroCoverSrc(block: HeroBlock, product: LandingProduct): string | null {
  const banner = block.bannerUrl?.trim();
  if (banner) return banner;
  const fromProduct = product.images.map((u) => (typeof u === "string" ? u.trim() : "")).find(Boolean);
  return fromProduct ?? null;
}

function formatPrice(amount: number, locale: LandingThemeLocale): string {
  const formatted = new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US").format(amount);
  return locale === "bn" ? `৳${formatted}` : `৳${formatted}`;
}

function discountPercent(price: number, discountPrice: number): number | null {
  if (price <= 0 || discountPrice >= price) return null;
  return Math.round(((price - discountPrice) / price) * 100);
}

/**
 * S1 — Book cover hero: portrait cover, headline, price, CTA to checkout.
 */
export function EbcHero({
  block,
  product,
  checkoutAnchorId,
  locale,
  toneIndex,
  previewViewport,
}: {
  block: HeroBlock;
  product: LandingProduct;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  toneIndex: number;
  previewViewport?: "mobile" | "desktop";
}) {
  const leading = ebcLeadingVar(locale);
  const compact = ebcPreferCompactLayout(previewViewport);
  const href = ebcCheckoutHref(checkoutAnchorId);
  const ctaLabel = block.ctaLabel?.trim() || (locale === "bn" ? "অর্ডার করুন" : "Place order");
  const coverSrc = heroCoverSrc(block, product);
  const productLabel = locale === "bn" ? product.name : product.nameEn || product.name;

  const hasDiscount =
    product.discountPrice != null &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const displayPrice = hasDiscount ? product.discountPrice! : product.price;
  const pct = hasDiscount ? discountPercent(product.price, product.discountPrice!) : null;

  const trustChips =
    locale === "bn"
      ? ["COD যেখানে ডেলিভারি", "দ্রুত ডিসপ্যাচ", "অরিজিনাল বই"]
      : ["COD where we deliver", "Fast dispatch", "Authentic book"];

  return (
    <EbcSectionShell toneIndex={toneIndex}>
      <div
        className="mx-auto w-full max-w-5xl min-w-0 px-4 sm:px-6"
        data-maslama-vc="hero"
      >
        <div
          className={
            compact
              ? "flex flex-col gap-8"
              : "grid items-center gap-10 md:grid-cols-12 md:gap-12"
          }
        >
          <div
            className={
              compact ? "mx-auto w-full max-w-[15rem]" : "md:col-span-5 md:col-start-8 md:order-2"
            }
          >
            <LandingMediaSlot
              slot="ebc.hero.cover"
              src={coverSrc}
              alt={productLabel}
              priority
              className="w-full"
              objectFit={block.bannerObjectFit ?? "cover"}
              objectPosition={block.bannerObjectPosition}
            />
          </div>

          <div className={compact ? "min-w-0" : "min-w-0 md:col-span-7 md:order-1"}>
            {block.eyebrow ? (
              <p
                className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--lp-primary)]"
                style={{ lineHeight: leading }}
              >
                {block.eyebrow}
              </p>
            ) : null}
            <h1
              className={`font-display text-2xl font-bold tracking-tight text-[var(--lp-text)] text-pretty sm:text-3xl md:text-4xl ${block.eyebrow ? "mt-3" : ""}`}
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.1 }}
            >
              {block.heading}
            </h1>
            {block.sub ? (
              <p
                className="mt-4 max-w-prose text-[var(--lp-muted)]"
                style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
              >
                {block.sub}
              </p>
            ) : null}

            <div className="mt-6 flex flex-wrap items-end gap-x-3 gap-y-2">
              <p className="font-display text-2xl font-bold tabular-nums text-[var(--lp-primary)] sm:text-3xl">
                {formatPrice(displayPrice, locale)}
              </p>
              {hasDiscount ? (
                <p className="text-lg text-[var(--lp-muted)] line-through tabular-nums">
                  {formatPrice(product.price, locale)}
                </p>
              ) : null}
              {pct != null ? (
                <span className="rounded-full bg-[var(--lp-accent)] px-2.5 py-0.5 text-xs font-bold text-[var(--lp-accent-ink)]">
                  {locale === "bn" ? `${pct}% ছাড়` : `${pct}% off`}
                </span>
              ) : null}
            </div>

            <div className="mt-7">
              <a
                href={href}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[var(--lp-radius-md)] bg-[var(--lp-conversion-cta-bg)] px-6 py-3 text-sm font-semibold text-[var(--lp-conversion-cta-text)] transition hover:opacity-95 sm:w-auto sm:min-w-[11rem]"
              >
                {ctaLabel}
              </a>
            </div>

            <ul className="mt-5 flex flex-wrap gap-2">
              {trustChips.map((label) => (
                <li
                  key={label}
                  className="rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--lp-muted)]"
                >
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </EbcSectionShell>
  );
}
