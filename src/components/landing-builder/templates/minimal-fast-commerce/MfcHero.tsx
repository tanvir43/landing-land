"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

function checkoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

/**
 * Compact asymmetric hero — never the generic centered overlay stack.
 */
export function MfcHero({
  block,
  checkoutAnchorId,
  locale,
  hasShowcase,
  previewViewport,
}: {
  block: HeroBlock;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  hasShowcase: boolean;
  /** When `"mobile"`, keep full-width hero copy in the admin preview even if the browser viewport is wide (media queries still match `md`). */
  previewViewport?: "mobile" | "desktop";
}) {
  const mobilePreview = previewViewport === "mobile";
  // When the editor drags the section taller, give the banner an explicit
  // pixel height (from the dragged value). Explicit height — rather than flex
  // fill — is required so the `fill` image's `h-full` resolves reliably
  // (percentage heights don't resolve against a flex-grow height, which made
  // the image collapse/disappear).
  const stretchH = block.blockLayout?.minHeight;
  const bannerStyle = stretchH ? { height: `${stretchH}px` } : undefined;
  const bannerSlotClass = stretchH
    ? "w-full h-full !aspect-auto !max-h-none"
    : "w-full";
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const href = checkoutHref(checkoutAnchorId);
  const ctaLabel = block.ctaLabel?.trim() || (locale === "bn" ? "অর্ডার করুন" : "Order now");
  const secondaryLabel =
    block.secondaryCtaLabel?.trim() || (locale === "bn" ? "পণ্য দেখুন" : "View picks");
  const banner = block.bannerUrl?.trim();
  const imageSectionUrl = block.imageSectionUrl?.trim();
  const splitProduct =
    Boolean(banner) &&
    Boolean(block.imageSectionEnabled) &&
    Boolean(imageSectionUrl) &&
    !block.videoEnabled;

  const primaryBtnClass =
    "inline-flex min-h-[48px] w-full items-center justify-center rounded-[var(--lp-radius-md)] bg-[var(--lp-conversion-cta-bg)] px-5 py-3 text-sm font-semibold text-[var(--lp-conversion-cta-text)] transition hover:opacity-95 sm:w-auto sm:min-w-[11rem]";

  const secondaryClass =
    "inline-flex min-h-[44px] items-center justify-center text-sm font-semibold text-[var(--lp-muted)] underline decoration-[var(--lp-primary)] decoration-2 underline-offset-4 hover:text-[var(--lp-text)]";

  const columnBorder =
    "relative border-l-[3px] border-[var(--lp-primary)] pl-4 sm:pl-5";
  const noBannerColumnMax = mobilePreview
    ? `w-full max-w-full ${columnBorder}`
    : `max-w-[min(100%,42rem)] md:max-w-[58%] ${columnBorder}`;

  const eyebrowNode = (
    <EditableText
      as="p"
      blockId={block.id}
      path="eyebrow"
      value={block.eyebrow}
      hideWhenEmpty
      placeholder="Eyebrow label"
      ariaLabel="Hero eyebrow"
      className="font-display text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--lp-muted)]"
      style={{ lineHeight: leading }}
    />
  );

  const ctaNode = (
    <a href={href} className={primaryBtnClass}>
      <EditableText
        as="span"
        blockId={block.id}
        path="ctaLabel"
        value={ctaLabel}
        placeholder="Button label"
        ariaLabel="Hero button label"
      />
    </a>
  );

  if (!banner) {
    return (
      <div className="w-full min-w-0" data-maslama-vc="hero">
        <div className="relative w-full min-w-0" style={bannerStyle} data-lp-hero-banner>
          <EditableMediaSlot
            blockId={block.id}
            slot="mfc.hero.banner"
            label="Hero banner"
            src={null}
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
          <div className="pointer-events-none absolute inset-0 z-[6] bg-gradient-to-t from-[var(--lp-bg)]/80 via-transparent to-transparent" />
        </div>
        <div className="mx-auto min-w-0 max-w-6xl px-4 pb-1 pt-5 sm:px-6 sm:pt-6">
          <div className={noBannerColumnMax}>
            {eyebrowNode}
            <EditableText
              as="h1"
              blockId={block.id}
              path="heading"
              value={block.heading}
              placeholder="Hero heading"
              ariaLabel="Hero heading"
              className="mt-2 break-normal font-display font-bold tracking-tight text-[var(--lp-text)] text-pretty"
              style={{ fontSize: "var(--lp-text-4xl)", lineHeight: 1.08 }}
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
              className="mt-3 max-w-prose break-normal text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
            />
            <div className="mt-6 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-center">
              {ctaNode}
              {hasShowcase ? (
                <a href="#lp-showcase" className={secondaryClass}>
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path="secondaryCtaLabel"
                    value={secondaryLabel}
                    placeholder={locale === "bn" ? "পণ্য দেখুন" : "View picks"}
                    ariaLabel="Hero secondary link label"
                  />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (splitProduct) {
    return (
      <div className="mx-auto min-w-0 max-w-6xl px-4 sm:px-6" data-maslama-vc="hero">
        <div className="grid items-start gap-6 md:grid-cols-12 md:gap-8">
          <div className="relative min-h-0 md:col-span-5">
            <EditableMediaSlot
              blockId={block.id}
              slot="mfc.hero.product"
              label="Hero product image"
              src={banner!}
              alt=""
              priority
              className="w-full"
              objectFit={block.bannerObjectFit}
              objectPosition={block.bannerObjectPosition}
              urlPath="bannerUrl"
              imageIdPath="bannerTenantImageId"
              fitPath="bannerObjectFit"
              positionPath="bannerObjectPosition"
              currentImageId={block.bannerTenantImageId}
            />
            <div className="relative mt-3 w-full md:mt-4">
              <EditableMediaSlot
                blockId={block.id}
                slot="mfc.hero.strip"
                label="Hero secondary strip"
                src={imageSectionUrl!}
                alt=""
                loading="lazy"
                className="w-full"
                objectFit={block.imageSectionObjectFit}
                objectPosition={block.imageSectionObjectPosition}
                urlPath="imageSectionUrl"
                imageIdPath="imageSectionTenantImageId"
                fitPath="imageSectionObjectFit"
                positionPath="imageSectionObjectPosition"
                currentImageId={block.imageSectionTenantImageId}
              />
            </div>
          </div>
          <div className="min-w-0 md:col-span-7 md:pt-1">
            {eyebrowNode}
            <EditableText
              as="h1"
              blockId={block.id}
              path="heading"
              value={block.heading}
              placeholder="Hero heading"
              ariaLabel="Hero heading"
              className="mt-2 break-normal font-display font-bold tracking-tight text-[var(--lp-text)] text-pretty"
              style={{ fontSize: "var(--lp-text-4xl)", lineHeight: 1.08 }}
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
              className="mt-3 max-w-xl break-normal text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
            />
            <div className="mt-6 flex w-full max-w-lg flex-col gap-3 sm:flex-row sm:items-center">
              {ctaNode}
            {hasShowcase ? (
              <a href="#lp-showcase" className={secondaryClass}>
                <EditableText
                  as="span"
                  blockId={block.id}
                  path="secondaryCtaLabel"
                  value={secondaryLabel}
                  placeholder={locale === "bn" ? "আরও পণ্য" : "More items"}
                  ariaLabel="Hero secondary link label"
                />
              </a>
            ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0" data-maslama-vc="hero">
      <div className="relative w-full min-w-0" style={bannerStyle} data-lp-hero-banner>
        <EditableMediaSlot
          blockId={block.id}
          slot="mfc.hero.banner"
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
        <div className="pointer-events-none absolute inset-0 z-[6] bg-gradient-to-t from-[var(--lp-bg)]/80 via-transparent to-transparent" />
      </div>
      <div className="mx-auto min-w-0 max-w-6xl px-4 pb-1 pt-5 sm:px-6 sm:pt-6">
        <div
          className={
            mobilePreview
              ? "max-w-full"
              : "max-w-2xl md:mr-auto md:max-w-[min(42rem,55%)]"
          }
        >
          {eyebrowNode}
          <EditableText
            as="h1"
            blockId={block.id}
            path="heading"
            value={block.heading}
            placeholder="Hero heading"
            ariaLabel="Hero heading"
            className="mt-2 break-normal font-display font-bold tracking-tight text-[var(--lp-text)] text-pretty"
            style={{ fontSize: "var(--lp-text-3xl)", lineHeight: 1.1 }}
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
            className="mt-3 max-w-prose break-normal text-[var(--lp-muted)]"
            style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
          />
          <div className="mt-5 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-center">
            {ctaNode}
            {hasShowcase ? (
              <a href="#lp-showcase" className={secondaryClass}>
                <EditableText
                  as="span"
                  blockId={block.id}
                  path="secondaryCtaLabel"
                  value={secondaryLabel}
                  placeholder={locale === "bn" ? "পণ্য দেখুন" : "Browse rail"}
                  ariaLabel="Hero secondary link label"
                />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
