"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { LandingProduct } from "@/components/landing/types";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { LandingProductPrice } from "@/components/landing-builder/LandingProductPrice";
import { EbcSectionShell } from "./EbcSectionShell";
import {
  ebcCheckoutHref,
  ebcDefaultHeroTrustChips,
  ebcLeadingVar,
  ebcPreferCompactLayout,
  ebcResolveStringList,
} from "./ebc-utils";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

function heroCoverSrc(block: HeroBlock, product: LandingProduct): string | null {
  const banner = block.bannerUrl?.trim();
  if (banner) return banner;
  const fromProduct = product.images.map((u) => (typeof u === "string" ? u.trim() : "")).find(Boolean);
  return fromProduct ?? null;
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
  const coverSrc = heroCoverSrc(block, product);
  const editing = Boolean(useEditController());
  const trustChipDefaults = ebcDefaultHeroTrustChips(locale);
  const trustChips = ebcResolveStringList(block.trustChips, trustChipDefaults, editing);
  const defaultCta = locale === "bn" ? "অর্ডার করুন" : "Place order";

  const productLabel = locale === "bn" ? product.name : product.nameEn || product.name;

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
            <EditableMediaSlot
              blockId={block.id}
              slot="ebc.hero.cover"
              label="Book cover"
              src={coverSrc}
              alt={productLabel}
              priority
              className="w-full"
              objectFit={block.bannerObjectFit ?? "cover"}
              objectPosition={block.bannerObjectPosition}
              urlPath="bannerUrl"
              imageIdPath="bannerTenantImageId"
              fitPath="bannerObjectFit"
              positionPath="bannerObjectPosition"
              currentImageId={block.bannerTenantImageId}
            />
          </div>

          <div className={compact ? "min-w-0" : "min-w-0 md:col-span-7 md:order-1"}>
            <EditableText
              as="p"
              blockId={block.id}
              path="eyebrow"
              value={block.eyebrow}
              hideWhenEmpty
              placeholder="Eyebrow label"
              ariaLabel="Hero eyebrow"
              className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--lp-primary)]"
              style={{ lineHeight: leading }}
            />
            <EditableText
              as="h1"
              blockId={block.id}
              path="heading"
              value={block.heading}
              placeholder="Hero heading"
              ariaLabel="Hero heading"
              className={`font-display text-2xl font-bold tracking-tight text-[var(--lp-text)] text-pretty sm:text-3xl md:text-4xl ${block.eyebrow?.trim() ? "mt-3" : ""}`}
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.1 }}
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
              className="mt-4 max-w-prose text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
            />

            <div className="mt-6">
              <LandingProductPrice
                product={product}
                className="font-display text-2xl font-bold text-[var(--lp-primary)] sm:text-3xl"
                compareClassName="ml-2 text-lg text-[var(--lp-muted)] line-through"
              />
            </div>

            <div className="mt-7">
              <a
                href={href}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[var(--lp-radius-md)] bg-[var(--lp-conversion-cta-bg)] px-6 py-3 text-sm font-semibold text-[var(--lp-conversion-cta-text)] transition hover:opacity-95 sm:w-auto sm:min-w-[11rem]"
              >
                <EditableText
                  as="span"
                  blockId={block.id}
                  path="ctaLabel"
                  value={block.ctaLabel}
                  placeholder={defaultCta}
                  ariaLabel="Hero button label"
                  removable={false}
                />
              </a>
            </div>

            <ul className="mt-5 flex flex-wrap gap-2">
              {trustChips.map(({ value, pathIndex }) => (
                <li
                  key={pathIndex}
                  className="relative mr-1 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--lp-muted)]"
                >
                  <RemoveItemButton
                    blockId={block.id}
                    arrayPath="trustChips"
                    index={pathIndex}
                    variant="chip"
                  />
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path={`trustChips.${pathIndex}`}
                    value={value}
                    placeholder="Trust badge"
                    ariaLabel={`Hero trust badge ${pathIndex + 1}`}
                    removable={false}
                  />
                </li>
              ))}
            </ul>
            {editing ? (
              <AddItemButton
                blockId={block.id}
                arrayPath="trustChips"
                item="Trust badge"
                label="Add trust badge"
              />
            ) : null}
          </div>
        </div>
      </div>
    </EbcSectionShell>
  );
}
