"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { LandingProductPrice } from "@/components/landing-builder/LandingProductPrice";
import type { LandingProduct } from "@/components/landing/types";
import { sltrGutter, sltrMax } from "./sltr-layout";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

function checkoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

/**
 * Editorial hero — asymmetric type + offset masthead; calm primary CTA, text secondary.
 */
export function SltrEditorialHero({
  block,
  product,
  checkoutAnchorId,
  locale,
  previewViewport,
}: {
  block: HeroBlock;
  product: LandingProduct;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const mobilePreview = previewViewport === "mobile";
  const href = checkoutHref(checkoutAnchorId);
  const secondaryDefault =
    locale === "bn" ? "পণ্যের ছবি দেখুন" : "See the table";
  const banner = block.bannerUrl?.trim();
  const captionDefault =
    locale === "bn"
      ? "ছবিটি আপনার ব্যাচের মতো নাও হতে পারে — আপলোড করে নিজের গল্প বলুন।"
      : "Your upload becomes the masthead — show the craft, not a stock cliché.";
  const stretchH = block.blockLayout?.minHeight;
  const mastheadClass = stretchH ? "h-full w-full !aspect-auto !max-h-none" : "w-full";
  const mastheadWrapStyle = stretchH ? { height: `${stretchH}px` } : undefined;

  const primaryClass =
    "inline-flex min-h-[48px] items-center justify-center rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-conversion-cta-bg)] px-6 py-3 text-sm font-semibold text-[var(--lp-conversion-cta-text)] transition hover:opacity-[0.94]";
  const secondaryClass =
    "inline-flex min-h-[44px] items-center justify-center text-sm font-medium text-[var(--lp-muted)] underline decoration-[var(--lp-accent)] decoration-1 underline-offset-[6px] hover:text-[var(--lp-text)]";

  return (
    <header
      className="border-b border-[var(--lp-border)]/60 bg-[var(--lp-bg)] pb-12 pt-10 sm:pb-16 sm:pt-12 md:pb-20 md:pt-16"
      data-maslama-vc="hero"
    >
      <div className={`${sltrMax} ${sltrGutter}`}>
        <div
          className={
            mobilePreview
              ? "flex flex-col gap-10"
              : "grid items-end gap-10 md:grid-cols-12 md:gap-8 lg:gap-10"
          }
        >
          <div className={mobilePreview ? "min-w-0" : "min-w-0 md:col-span-7"}>
            <EditableText
              as="p"
              blockId={block.id}
              path="eyebrow"
              value={block.eyebrow}
              hideWhenEmpty
              placeholder="Eyebrow label"
              ariaLabel="Hero eyebrow"
              className="font-display text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--lp-muted)]"
              style={{ lineHeight: leading }}
            />
            <EditableText
              as="h1"
              blockId={block.id}
              path="heading"
              value={block.heading}
              placeholder="Hero heading"
              ariaLabel="Hero heading"
              className="mt-3 max-w-[22ch] break-normal font-display font-semibold tracking-tight text-[var(--lp-text)] text-pretty sm:max-w-none"
              style={{
                fontSize: mobilePreview ? "var(--lp-text-3xl)" : "var(--lp-text-4xl)",
                lineHeight: locale === "bn" ? 1.12 : 1.06,
              }}
            />
            <EditableText
              as="p"
              blockId={block.id}
              path="sub"
              value={block.sub}
              hideWhenEmpty
              multiline
              placeholder="Supporting text"
              ariaLabel="Hero supporting text"
              className="mt-5 max-w-prose text-pretty text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
            />
            <div className="mt-8 flex w-full max-w-lg flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <a href={href} className={primaryClass}>
                <EditableText
                  as="span"
                  blockId={block.id}
                  path="ctaLabel"
                  value={block.ctaLabel}
                  placeholder={locale === "bn" ? "একটি ব্যাচ বেছে নিন" : "Choose a batch"}
                  ariaLabel="Hero button label"
                />
              </a>
              <a href="#lp-showcase" className={secondaryClass}>
                <EditableText
                  as="span"
                  blockId={block.id}
                  path="secondaryCtaLabel"
                  value={block.secondaryCtaLabel}
                  placeholder={secondaryDefault}
                  ariaLabel="Hero secondary link label"
                />
              </a>
            </div>
            {product.price > 0 ? (
              <LandingProductPrice
                product={product}
                className="mt-6 font-display text-base font-semibold text-[var(--lp-text)]"
                compareClassName="ml-2 text-sm font-normal text-[var(--lp-muted)] line-through"
              />
            ) : null}
          </div>

          <div
            className={
              mobilePreview
                ? "relative w-full min-w-0"
                : "relative min-w-0 md:col-span-5 md:justify-self-end md:pb-2"
            }
          >
            <div
              className={
                mobilePreview
                  ? "relative"
                  : "relative md:translate-x-1 md:-translate-y-2 lg:translate-x-2"
              }
              style={mastheadWrapStyle}
              data-lp-hero-banner
            >
              <EditableMediaSlot
                blockId={block.id}
                slot="sltr.hero.masthead"
                label="Hero masthead"
                src={banner || null}
                alt=""
                priority
                className={mastheadClass}
                wrapperClassName={stretchH ? "h-full" : undefined}
                objectFit={block.bannerObjectFit}
                objectPosition={block.bannerObjectPosition}
                urlPath="bannerUrl"
                imageIdPath="bannerTenantImageId"
                fitPath="bannerObjectFit"
                positionPath="bannerObjectPosition"
                currentImageId={block.bannerTenantImageId}
              />
            </div>
            <EditableText
              as="p"
              blockId={block.id}
              path="bannerCaption"
              value={block.bannerCaption?.trim() || captionDefault}
              multiline
              placeholder={captionDefault}
              ariaLabel="Hero image caption"
              className="mt-3 max-w-xs font-display text-[11px] leading-relaxed text-[var(--lp-muted)]"
              style={{ lineHeight: leading }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
