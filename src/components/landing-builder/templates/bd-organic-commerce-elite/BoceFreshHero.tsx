"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Sprout,
  Truck,
  Wallet,
  RefreshCcw,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import {
  boceCtaPrimary,
  boceCtaSecondary,
  boceEyebrow,
  boceFreshBadge,
  boceGutter,
  boceMax,
  boceOfferBadge,
  boceTrustChip,
} from "./boce-layout";
import {
  boceCheckoutHref,
  boceDefaultHeroCta,
  boceDefaultHeroTrustChips,
  boceLeadingVar,
  bocePreferCompactLayout,
  boceResolveStringList,
  boceSectionAnchor,
  boceAnimateEntrance,
} from "./boce-utils";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

/**
 * BOCE Premium Fresh Hero — appetite-led product framing.
 *
 * Mobile-first: product photo dominates the first viewport (BD Facebook
 * ad continuation pattern). Headline + sub + dual CTA stack tightly so
 * the entire conversion unit lands above the fold on phones.
 *
 * Floating "order pulse" badge — a soft pulsating accent disc on the
 * product photo signals "live ordering happening now" without faking
 * real-time data. This is the BD F-commerce dopamine cue.
 *
 * Trust mini-row sits beneath the CTAs so the FIRST viewport already
 * communicates: fresh harvest · organic · COD · 72h delivery · return.
 */
function resolveHeroBanner(block: HeroBlock, product: LandingProduct): string | null {
  const fromBlock = block.bannerUrl?.trim();
  if (fromBlock) return fromBlock;
  const fromProduct = product.images
    .map((u) => (typeof u === "string" ? u.trim() : ""))
    .find(Boolean);
  if (fromProduct) return fromProduct;
  return "https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=1600&q=80";
}

export function BoceFreshHero({
  block,
  product,
  checkoutAnchorId,
  locale,
  preview,
  previewViewport,
}: {
  block: HeroBlock;
  product: LandingProduct;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const animate = boceAnimateEntrance(preview, reduced, previewViewport);
  const compact = bocePreferCompactLayout(previewViewport);
  const leading = boceLeadingVar(locale);
  const defaults = boceDefaultHeroCta(locale);
  const primaryHref = boceCheckoutHref(checkoutAnchorId);
  const editing = Boolean(useEditController());
  const ctaLabel = block.ctaLabel?.trim() || defaults.primary;
  const secondaryLabel = block.secondaryCtaLabel?.trim() || defaults.secondary;
  const banner = resolveHeroBanner(block, product);
  const basketSrc = block.imageSectionUrl?.trim() || null;
  const showBasket =
    (block.imageSectionEnabled === true && Boolean(basketSrc)) ||
    (editing && block.imageSectionEnabled !== false);

  const trustChipDefaults = boceDefaultHeroTrustChips(locale);
  const trustChips = boceResolveStringList(block.trustChips, trustChipDefaults, editing);
  const trustIcons = [Sprout, Truck, Wallet, RefreshCcw] as const;

  const offerBadgeDefault = locale === "bn" ? "সিজনাল হারভেস্ট" : "Seasonal harvest";
  const freshBadgeDefault = locale === "bn" ? "আজ পাড়া তাজা" : "Picked today";
  const pulseDefault =
    locale === "bn" ? "৪৭ জন এখন অর্ডার করছেন" : "47 people ordering now";
  const codNoteDefault =
    locale === "bn"
      ? "অর্ডার কনফার্ম করার পরে দাম পরিশোধ করুন — কোনো অগ্রিম পেমেন্ট নয়।"
      : "Pay only when your order is confirmed — no advance payment.";

  const stretchH = block.blockLayout?.minHeight;
  const bannerStyle = stretchH ? { height: `${stretchH}px` } : undefined;
  const bannerSlotClass = stretchH
    ? "w-full h-full !aspect-auto !max-h-none"
    : "w-full";

  const copyColumn = (
    <div className="min-w-0 w-full">
      <motion.p
        className={boceEyebrow}
        style={{ lineHeight: leading }}
        initial={animate ? { opacity: 0, y: -8 } : false}
        animate={animate ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <span
          className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--lp-accent)]"
          aria-hidden
        />
        <EditableText
          as="span"
          blockId={block.id}
          path="eyebrow"
          value={block.eyebrow}
          hideWhenEmpty
          placeholder="Eyebrow"
          ariaLabel="Hero eyebrow"
        />
      </motion.p>

      <motion.div
        className="mt-5 font-display font-extrabold tracking-tight text-[var(--lp-text)] text-pretty"
        style={{
          fontSize: compact
            ? "clamp(1.95rem, 6.6vw, 2.6rem)"
            : "clamp(2.15rem, 4.6vw, 3.35rem)",
          lineHeight: locale === "bn" ? 1.18 : 1.06,
          maxWidth: compact ? "20ch" : "18ch",
        }}
        initial={animate ? { opacity: 0, y: 14 } : false}
        animate={animate ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.05 }}
      >
        <EditableText
          as="h1"
          blockId={block.id}
          path="heading"
          value={block.heading}
          placeholder="Hero heading"
          ariaLabel="Hero heading"
        />
      </motion.div>

      <motion.div
        className="mt-5 max-w-prose text-[var(--lp-muted)]"
        style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
        initial={animate ? { opacity: 0, y: 10 } : false}
        animate={animate ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.12 }}
      >
        <EditableText
          as="p"
          blockId={block.id}
          path="sub"
          value={block.sub}
          hideWhenEmpty
          multiline
          placeholder="Supporting text"
          ariaLabel="Hero supporting text"
        />
      </motion.div>

      <motion.div
        className="mt-8 flex w-full flex-col gap-3 sm:max-w-xl sm:flex-row sm:items-center"
        initial={animate ? { opacity: 0, y: 12 } : false}
        animate={animate ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
      >
        <a href={primaryHref} className={boceCtaPrimary}>
          <ShoppingBag className="h-4 w-4" aria-hidden />
          <EditableText
            as="span"
            blockId={block.id}
            path="ctaLabel"
            value={ctaLabel}
            placeholder={defaults.primary}
            ariaLabel="Hero primary button label"
          />
          <span
            aria-hidden
            className="ml-1 inline-block transition-transform group-hover:translate-x-0.5"
          >
            →
          </span>
        </a>
        <a href={boceSectionAnchor.rail} className={boceCtaSecondary}>
          <EditableText
            as="span"
            blockId={block.id}
            path="secondaryCtaLabel"
            value={secondaryLabel}
            placeholder={defaults.secondary}
            ariaLabel="Hero secondary link label"
          />
        </a>
      </motion.div>

      <motion.ul
        className="mt-7 flex flex-wrap gap-2"
        aria-label={locale === "bn" ? "ট্রাস্ট ব্যাজ" : "Trust badges"}
        initial={animate ? { opacity: 0, y: 10 } : false}
        animate={animate ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.28 }}
      >
        {trustChips.map(({ value, pathIndex }) => {
          const Icon = trustIcons[pathIndex % trustIcons.length] ?? Sprout;
          return (
            <li key={pathIndex} className={`${boceTrustChip} relative mr-1`}>
              <RemoveItemButton
                blockId={block.id}
                arrayPath="trustChips"
                index={pathIndex}
                variant="chip"
              />
              <Icon className="h-3.5 w-3.5 text-[var(--lp-primary)]" aria-hidden />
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
          );
        })}
      </motion.ul>
      {editing ? (
        <AddItemButton
          blockId={block.id}
          arrayPath="trustChips"
          item="Trust badge"
          label="Add trust badge"
        />
      ) : null}

      <div className="mt-5 flex items-center gap-2 text-[12px] font-semibold text-[var(--lp-muted)]">
        <ShieldCheck className="h-4 w-4 text-[var(--lp-primary)]" aria-hidden />
        <EditableText
          as="span"
          blockId={block.id}
          path="bannerCaption"
          value={block.bannerCaption?.trim() || codNoteDefault}
          placeholder={codNoteDefault}
          ariaLabel="Hero COD note"
        />
      </div>
    </div>
  );

  const productColumn = (
    <motion.div
      className="relative w-full min-w-0"
      initial={animate ? { opacity: 0, scale: 0.96 } : false}
      animate={animate ? { opacity: 1, scale: 1 } : undefined}
      transition={animate ? { duration: 0.7, ease: "easeOut" } : undefined}
    >
      {/* Top-left "Seasonal harvest" offer badge */}
      <span
        className={`${boceOfferBadge} absolute -left-2 top-3 z-20 -rotate-2 sm:-left-3 sm:top-5`}
      >
        <Sprout className="h-3 w-3" aria-hidden />
        <EditableText
          as="span"
          blockId={block.id}
          path="sectionLabel"
          value={block.sectionLabel?.trim() || offerBadgeDefault}
          placeholder={offerBadgeDefault}
          ariaLabel="Seasonal harvest badge"
          removable={false}
        />
      </span>

      {/* Top-right "Picked today" fresh badge */}
      <span
        className={`${boceFreshBadge} absolute -right-2 top-3 z-20 rotate-3 sm:-right-3 sm:top-5`}
      >
        <EditableText
          as="span"
          blockId={block.id}
          path="sectionEyebrow"
          value={block.sectionEyebrow?.trim() || freshBadgeDefault}
          placeholder={freshBadgeDefault}
          ariaLabel="Picked today badge"
          removable={false}
        />
      </span>

      <div className="relative" style={bannerStyle} data-lp-hero-banner>
        <EditableMediaSlot
          blockId={block.id}
          slot="boce.hero.product"
          label="Hero product image"
          src={banner}
          alt=""
          priority
          className={bannerSlotClass}
          wrapperClassName={stretchH ? "h-full" : undefined}
          objectFit={block.bannerObjectFit ?? "cover"}
          objectPosition={block.bannerObjectPosition}
          urlPath="bannerUrl"
          imageIdPath="bannerTenantImageId"
          fitPath="bannerObjectFit"
          positionPath="bannerObjectPosition"
          currentImageId={block.bannerTenantImageId}
        />

        {showBasket ? (
          <div className="absolute -bottom-3 -right-2 z-20 sm:-bottom-4 sm:-right-4">
            <EditableMediaSlot
              blockId={block.id}
              slot="boce.hero.basket"
              label="Harvest basket badge"
              src={basketSrc}
              alt=""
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
        ) : null}

        {/* Soft warm glow under the product photo (mango light) */}
        <div
          className="pointer-events-none absolute -bottom-6 left-6 right-6 -z-10 h-16 rounded-full bg-[color-mix(in_srgb,var(--lp-accent)_35%,transparent)] blur-3xl sm:left-12 sm:right-12"
          aria-hidden
        />
      </div>

      {/* Floating order pulse card — bottom-left of the product image */}
      <motion.div
        className="absolute -bottom-4 left-3 z-30 flex items-center gap-2 rounded-2xl bg-[var(--lp-surface)] px-3.5 py-2 shadow-[0_18px_38px_-14px_color-mix(in_srgb,var(--lp-primary)_35%,transparent),0_4px_10px_-3px_rgba(15,23,42,0.18)] ring-1 ring-inset ring-[color-mix(in_srgb,var(--lp-primary)_18%,transparent)] sm:-bottom-5 sm:left-5"
        initial={animate ? { opacity: 0, y: 10 } : false}
        animate={animate ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.6, ease: "easeOut", delay: 0.45 }}
      >
        <span className="relative flex h-2.5 w-2.5">
          <span
            className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--lp-accent)] opacity-75"
            aria-hidden
          />
          <span
            className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--lp-accent)]"
            aria-hidden
          />
        </span>
        <span className="text-[12px] font-bold text-[var(--lp-text)]">
          <EditableText
            as="span"
            blockId={block.id}
            path="imageCaption"
            value={block.imageCaption?.trim() || pulseDefault}
            placeholder={pulseDefault}
            ariaLabel="Order pulse label"
          />
        </span>
      </motion.div>
    </motion.div>
  );

  return (
    <header
      className="relative isolate overflow-hidden bg-[var(--lp-bg)]"
      data-maslama-vc="hero"
    >
      {/* Layered organic atmosphere — leaf wash + warm bloom */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_55%_at_90%_15%,color-mix(in_srgb,var(--lp-accent)_18%,transparent),transparent_65%),radial-gradient(ellipse_70%_60%_at_10%_85%,color-mix(in_srgb,var(--lp-primary)_22%,transparent),transparent_70%)]"
        aria-hidden
      />
      {/* Subtle accent rule under the trust strip */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-[var(--lp-accent)]/40 to-transparent"
        aria-hidden
      />

      <div
        className={`${boceMax} ${boceGutter} pb-16 pt-10 sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-18`}
      >
        <div
          className={
            compact
              ? "flex flex-col gap-12"
              : "grid items-center gap-12 lg:grid-cols-12 lg:gap-14"
          }
        >
          {/* MOBILE: product image first (appetite-led) — desktop: copy left, product right */}
          <div
            className={
              compact
                ? "min-w-0 order-2"
                : "min-w-0 order-1 lg:col-span-7 lg:order-1"
            }
          >
            {copyColumn}
          </div>
          <div
            className={
              compact
                ? "min-w-0 order-1"
                : "min-w-0 order-2 lg:col-span-5 lg:order-2"
            }
          >
            {productColumn}
          </div>
        </div>
      </div>
    </header>
  );
}
