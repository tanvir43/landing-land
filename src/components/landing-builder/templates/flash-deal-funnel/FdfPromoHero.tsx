"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import {
  RemoveSectionButton,
  RestoreSectionButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import { fdfContainer } from "./fdf-layout";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

function checkoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

/**
 * Structured promo hero — one focal CTA (primary), secondary as quiet link; accent used as a single accent rule.
 */
export function FdfPromoHero({
  block,
  checkoutAnchorId,
  locale,
  hasBundles,
  previewViewport,
}: {
  block: HeroBlock;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  hasBundles: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const mobilePreview = previewViewport === "mobile";
  const stretchH = block.blockLayout?.minHeight;
  const bannerStyle = stretchH ? { height: `${stretchH}px` } : undefined;
  const bannerSlotClass = stretchH
    ? "w-full h-full !aspect-auto !max-h-none"
    : "mx-auto w-full";
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const href = checkoutHref(checkoutAnchorId);
  const ctaLabel = block.ctaLabel?.trim() || (locale === "bn" ? "অর্ডার করুন" : "Order now");
  const secondaryLabel =
    block.secondaryCtaLabel?.trim() ||
    (locale === "bn" ? "কম্বো দেখুন" : "View bundles");
  const banner = block.bannerUrl?.trim() || null;
  const editing = Boolean(useEditController());
  const showDealPanel = block.dealPanelHidden !== true;

  const dp = block.fdfDealPanel;
  const dealEyebrowDefault = locale === "bn" ? "অফার সারাংশ" : "Offer summary";
  const dealTitleDefault = locale === "bn" ? "কম্বো মূল্য" : "Bundle price";
  const dealCompareDefault = locale === "bn" ? "রিটেল তুলনা" : "Retail compare";
  const dealFooterDefault =
    locale === "bn" ? "COD যেখানে উপলব্ধ · দ্রুত কনফার্মেশন" : "COD where available · fast confirmation";

  const primaryCta =
    "inline-flex min-h-[48px] w-full items-center justify-center rounded-[var(--lp-radius-md)] bg-[var(--lp-conversion-cta-bg)] px-5 py-3 text-sm font-semibold text-[var(--lp-conversion-cta-text)] transition hover:opacity-95 sm:w-auto sm:min-w-[11rem]";

  const secondaryCta =
    "inline-flex min-h-[44px] w-full items-center justify-center text-sm font-semibold text-[var(--lp-muted)] underline decoration-[var(--lp-border)] decoration-2 underline-offset-[6px] transition hover:text-[var(--lp-text)] sm:w-auto";

  const dealPanel = (
    <aside className="relative flex min-w-0 flex-col justify-between rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 shadow-sm sm:p-5">
      <RemoveSectionButton
        blockId={block.id}
        hiddenPath="dealPanelHidden"
        title="Remove price card"
      />
      <div className="border-l-2 border-[var(--lp-accent)] pl-3">
        <EditableText
          as="p"
          blockId={block.id}
          path="fdfDealPanel.eyebrow"
          value={dp?.eyebrow?.trim() || dealEyebrowDefault}
          placeholder={dealEyebrowDefault}
          ariaLabel="Deal panel eyebrow"
          className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--lp-muted)]"
        />
        <EditableText
          as="p"
          blockId={block.id}
          path="fdfDealPanel.title"
          value={dp?.title?.trim() || dealTitleDefault}
          placeholder={dealTitleDefault}
          ariaLabel="Deal panel title"
          className="mt-2 tabular-nums font-display text-xl font-bold tracking-tight text-[var(--lp-text)] sm:text-2xl"
          style={{ lineHeight: 1.2 }}
        />
        <EditableText
          as="p"
          blockId={block.id}
          path="fdfDealPanel.compareLine"
          value={dp?.compareLine?.trim() || dealCompareDefault}
          placeholder={dealCompareDefault}
          ariaLabel="Deal panel compare line"
          className="mt-1 text-xs text-[var(--lp-muted)] line-through"
        />
      </div>
      <EditableText
        as="p"
        blockId={block.id}
        path="fdfDealPanel.footer"
        value={dp?.footer?.trim() || dealFooterDefault}
        placeholder={dealFooterDefault}
        ariaLabel="Deal panel footer"
        className="mt-4 text-[11px] font-medium leading-snug text-[var(--lp-muted)]"
      />
    </aside>
  );

  const copyColumn = (
    <div className={`min-w-0 ${mobilePreview ? "max-w-full" : "max-w-xl"}`}>
      <EditableText
        as="p"
        blockId={block.id}
        path="eyebrow"
        value={block.eyebrow}
        hideWhenEmpty
        placeholder="Eyebrow"
        ariaLabel="Hero eyebrow"
        className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--lp-muted)]"
        style={{ lineHeight: leading }}
      />
      <EditableText
        as="h1"
        blockId={block.id}
        path="heading"
        value={block.heading}
        placeholder="Hero heading"
        ariaLabel="Hero heading"
        className="mt-2 break-words font-display font-bold tracking-tight text-[var(--lp-text)] text-pretty"
        style={{ fontSize: "var(--lp-text-3xl)", lineHeight: 1.12 }}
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
        className="mt-3 max-w-prose break-words text-[var(--lp-text)]"
        style={{ fontSize: "var(--lp-text-base)", lineHeight: leading, opacity: 0.82 }}
      />
      <div className="mt-6 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-center">
        <a href={href} className={primaryCta}>
          <EditableText
            as="span"
            blockId={block.id}
            path="ctaLabel"
            value={ctaLabel}
            placeholder="Primary CTA"
            ariaLabel="Hero primary button label"
          />
        </a>
        {hasBundles ? (
          <a href="#lp-bundles" className={secondaryCta}>
            <EditableText
              as="span"
              blockId={block.id}
              path="secondaryCtaLabel"
              value={secondaryLabel}
              placeholder="Secondary CTA"
              ariaLabel="Hero secondary button label"
            />
          </a>
        ) : null}
      </div>
    </div>
  );

  const bannerNode = (
    <div
      className="relative w-full min-w-0 overflow-hidden bg-[var(--lp-surface-alt)]"
      style={bannerStyle}
      data-lp-hero-banner
    >
      <EditableMediaSlot
        blockId={block.id}
        slot="fdf.hero.offer"
        label="Hero banner"
        src={banner}
        alt=""
        priority
        className={bannerSlotClass}
        wrapperClassName={stretchH ? "h-full" : undefined}
        objectFit={block.bannerObjectFit}
        objectPosition={block.bannerObjectPosition}
        urlPath="bannerUrl"
        imageIdPath="bannerTenantImageId"
        fitPath="bannerObjectFit"
        positionPath="bannerObjectPosition"
        currentImageId={block.bannerTenantImageId}
      />
      <div className="pointer-events-none absolute inset-0 z-[8] bg-[var(--lp-bg)]/25" />
    </div>
  );

  return (
    <div className="w-full min-w-0 overflow-x-hidden" data-maslama-vc="hero">
      {bannerNode}
      <div className={`${fdfContainer} py-7 sm:py-9`}>
        <div className="grid items-start gap-8 md:grid-cols-12 md:gap-10">
          <div className={`min-w-0 ${showDealPanel ? "md:col-span-7" : "md:col-span-12"}`}>
            {copyColumn}
          </div>
          {showDealPanel ? (
            <div className="min-w-0 md:col-span-5">{dealPanel}</div>
          ) : editing ? (
            <div className="flex min-w-0 justify-center md:col-span-5 md:justify-end">
              <RestoreSectionButton
                blockId={block.id}
                hiddenPath="dealPanelHidden"
                label={locale === "bn" ? "মূল্য কার্ড যোগ করুন" : "Add price card"}
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
