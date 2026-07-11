"use client";

import type { Dispatch, SetStateAction } from "react";
import {
  Lock,
  ShieldCheck,
  Truck,
  Wallet,
  Sprout,
  PhoneCall,
  CheckCircle2,
} from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { CartLine, LandingProduct, LandingSettings } from "@/components/landing/types";
import { CheckoutBlock } from "@/components/landing-builder/blocks/CheckoutBlock";
import { productEffectivePrice } from "@/components/landing-builder/LandingProductPrice";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { BoceSectionShell } from "./BoceSectionShell";
import { boceCheckoutBottomMobile, boceChapter, boceH2, bocePackCopy } from "./boce-layout";
import {
  boceDefaultCheckoutNextSteps,
  boceDefaultCheckoutTrustChips,
  boceResolveStringList,
} from "./boce-utils";

type Block = Extract<LandingBlock, { type: "checkout" }>;

/**
 * Order Terminal — premium visual shell around the platform's shared
 * CheckoutBlock. Designed to FEEL emotionally reassuring at the last
 * conversion step (the moment buyers hesitate the most).
 *
 * Shell composition:
 *  - Step pill above heading ("Step 3 of 3 · Order")
 *  - Heading + lock chapter
 *  - 4-up reassurance row (COD · Organic · Fresh · Tracking)
 *  - Header ribbon strip with lock icon
 *  - Soft inner panel with subtle inner ring (form area)
 *  - Confirmation note ("our team will call to confirm") under the form
 *  - Compact "next steps" callout (3 visual steps post-order)
 *
 * The actual form is the shared platform component — we wrap it in
 * premium chrome, never duplicate checkout logic.
 */
export function BoceOrderTerminal({
  block,
  product,
  settings,
  landingPageId,
  preview,
  cartOpen,
  setCartOpen,
  cart,
  setCart,
  locale = "en",
}: {
  block: Block;
  product: LandingProduct;
  settings: LandingSettings;
  landingPageId: string;
  preview?: boolean;
  cartOpen: boolean;
  setCartOpen: Dispatch<SetStateAction<boolean>>;
  cart: CartLine[];
  setCart: Dispatch<SetStateAction<CartLine[]>>;
  locale?: LandingThemeLocale;
}) {
  const editing = Boolean(useEditController());
  const defaultRibbon =
    locale === "bn"
      ? "Secure Checkout · ক্যাশ অন ডেলিভারি · ১০০% ফ্রেশনেস গ্যারান্টি"
      : "Secure Checkout · Cash on Delivery · 100% Freshness Guarantee";
  const ribbon = block.ribbonHeading?.trim() || defaultRibbon;

  const stepLabelDefault = locale === "bn" ? "ধাপ ৩ এর ৩ · অর্ডার" : "Step 3 of 3 · Order";
  const secureCheckoutDefault = locale === "bn" ? "নিরাপদ চেকআউট" : "Secure checkout";
  const nextStepsHeadingDefault =
    locale === "bn" ? "অর্ডারের পর কী হবে" : "What happens next";
  const footerNoteDefault =
    locale === "bn"
      ? "অর্ডার দেওয়ার পরে আমাদের প্রতিনিধি কনফার্মেশনের জন্য কল দেবে। কোনো অগ্রিম পেমেন্ট লাগবে না।"
      : "Our team will call to confirm your order after you submit. No advance payment needed.";

  const reassuranceDefaults = boceDefaultCheckoutTrustChips(locale);
  const reassurances = boceResolveStringList(block.trustChips, reassuranceDefaults, editing);
  const reassuranceIcons = [Wallet, Sprout, Truck, ShieldCheck] as const;

  const nextStepDefaults = boceDefaultCheckoutNextSteps(locale);
  const nextSteps = boceResolveStringList(block.steps, nextStepDefaults, editing);
  const nextStepIcons = [PhoneCall, Truck, CheckCircle2] as const;

  const checkoutProductKey = `${product.id}:${productEffectivePrice(product)}:${product.variants[0]?.label ?? product.name}`;

  return (
    <BoceSectionShell tone="secure" breath>
      <div
        className={`@container mx-auto max-w-2xl min-w-0 ${boceCheckoutBottomMobile} md:pb-0`}
        data-maslama-vc="checkout"
      >
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--lp-primary)_28%,var(--lp-border))] bg-[var(--lp-surface)] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[var(--lp-primary)] shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--lp-accent)]"
              aria-hidden
            />
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionLabel"
              value={block.sectionLabel?.trim() || stepLabelDefault}
              placeholder={stepLabelDefault}
              ariaLabel="Checkout step label"
            />
          </span>
          <p className={`${boceChapter} mt-4 justify-center`}>
            <Lock className="h-3.5 w-3.5" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={block.sectionEyebrow?.trim() || secureCheckoutDefault}
              placeholder={secureCheckoutDefault}
              ariaLabel="Secure checkout label"
            />
          </p>
          {block.heading?.trim() || editing ? (
            <EditableText
              as="h2"
              blockId={block.id}
              path="heading"
              value={block.heading}
              hideWhenEmpty={!editing}
              placeholder="Checkout heading"
              ariaLabel="Checkout heading"
              className={`${boceH2} mt-3`}
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
            />
          ) : null}
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-2.5 @3xl:grid-cols-4 @3xl:gap-3">
          {reassurances.map(({ value, pathIndex }) => {
            const Icon = reassuranceIcons[pathIndex % reassuranceIcons.length] ?? Wallet;
            return (
              <li
                key={pathIndex}
                className="relative flex min-w-0 flex-col items-center gap-2 rounded-2xl border border-[color-mix(in_srgb,var(--lp-primary)_18%,var(--lp-border))] bg-[var(--lp-surface)] px-3 py-3 text-center shadow-[0_2px_6px_rgba(15,23,42,0.05)]"
              >
                <RemoveItemButton blockId={block.id} arrayPath="trustChips" index={pathIndex} />
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--lp-primary)_10%,var(--lp-surface-alt))] text-[var(--lp-primary)]"
                  aria-hidden
                >
                  <Icon className="h-4 w-4" />
                </span>
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`trustChips.${pathIndex}`}
                  value={value}
                  placeholder="Reassurance"
                  ariaLabel={`Checkout reassurance ${pathIndex + 1}`}
                  className={`text-[11.5px] font-bold leading-snug text-[var(--lp-text)] @3xl:text-[12px] ${bocePackCopy}`}
                />
              </li>
            );
          })}
        </ul>
        {editing ? (
          <div className="mt-3 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="trustChips"
              item="Reassurance"
              label="Add reassurance"
            />
          </div>
        ) : null}

        {/* The premium order terminal frame */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-[color-mix(in_srgb,var(--lp-primary)_18%,var(--lp-border))] bg-[var(--lp-surface)] shadow-[0_30px_64px_-26px_color-mix(in_srgb,var(--lp-primary)_30%,transparent),0_8px_18px_-6px_rgba(15,23,42,0.12)] ring-1 ring-inset ring-[color-mix(in_srgb,var(--lp-primary)_8%,transparent)]">
          <div className="flex items-center justify-center gap-2 border-b border-[color-mix(in_srgb,var(--lp-primary)_18%,var(--lp-border))] bg-[color-mix(in_srgb,var(--lp-primary)_8%,var(--lp-surface-alt))] px-4 py-3">
            <Lock className="h-4 w-4 shrink-0 text-[var(--lp-primary)]" aria-hidden />
            <EditableText
              as="p"
              blockId={block.id}
              path="ribbonHeading"
              value={ribbon}
              placeholder={defaultRibbon}
              ariaLabel="Checkout ribbon heading"
              className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--lp-text)] sm:text-[12px]"
            />
          </div>
          <div className="boce-checkout-inner px-3 py-5 sm:px-6 [&_section]:max-w-none [&_section]:px-0 [&_section]:py-0">
            <CheckoutBlock
              key={checkoutProductKey}
              block={block}
              product={product}
              settings={settings}
              landingPageId={landingPageId}
              preview={preview}
              cartOpen={cartOpen}
              setCartOpen={setCartOpen}
              cart={cart}
              setCart={setCart}
              compactProductSummary
            />
          </div>
        </div>

        {/* "What happens next" — stacked steps on mobile; 3-up only when checkout column is wide */}
        <div className="mt-8 rounded-3xl border border-[color-mix(in_srgb,var(--lp-primary)_14%,var(--lp-border))] bg-[var(--lp-surface)] p-5 sm:p-6">
          <EditableText
            as="p"
            blockId={block.id}
            path="subheading"
            value={block.subheading?.trim() || nextStepsHeadingDefault}
            placeholder={nextStepsHeadingDefault}
            ariaLabel="Next steps heading"
            className={`text-[13px] font-bold text-[var(--lp-primary)] ${
              locale === "en" ? "uppercase tracking-[0.16em]" : ""
            }`}
          />
          <ol className="mt-4 grid grid-cols-1 gap-3 @2xl:grid-cols-3 @2xl:gap-4">
            {nextSteps.map((s, i) => {
              const Icon = nextStepIcons[i % nextStepIcons.length] ?? PhoneCall;
              return (
                <li
                  key={s.pathIndex}
                  className="relative flex min-w-0 items-center gap-3 rounded-2xl bg-[color-mix(in_srgb,var(--lp-primary)_6%,var(--lp-surface-alt))] px-4 py-3.5 ring-1 ring-inset ring-[color-mix(in_srgb,var(--lp-primary)_10%,var(--lp-border))] @2xl:flex-col @2xl:items-start @2xl:gap-2.5 @2xl:py-4"
                >
                  <RemoveItemButton blockId={block.id} arrayPath="steps" index={s.pathIndex} />
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--lp-primary)] font-display text-[12px] font-extrabold tabular-nums text-[var(--lp-primary-ink)] shadow-[0_6px_14px_-4px_color-mix(in_srgb,var(--lp-primary)_45%,transparent)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--lp-primary)_12%,var(--lp-surface))] text-[var(--lp-primary)]"
                    aria-hidden
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path={`steps.${s.pathIndex}`}
                    value={s.value}
                    placeholder="Next step"
                    ariaLabel={`Next step ${s.pathIndex + 1}`}
                    className={`min-w-0 flex-1 text-[13px] font-semibold leading-snug text-[var(--lp-text)] @2xl:flex-none ${bocePackCopy}`}
                  />
                </li>
              );
            })}
          </ol>
          {editing ? (
            <div className="mt-3 flex justify-center">
              <AddItemButton
                blockId={block.id}
                arrayPath="steps"
                item="Next step"
                label="Add next step"
              />
            </div>
          ) : null}
        </div>

        <EditableText
          as="p"
          blockId={block.id}
          path="footerNote"
          value={block.footerNote?.trim() || footerNoteDefault}
          placeholder={footerNoteDefault}
          ariaLabel="Checkout footer note"
          className={`mt-6 text-center text-[12px] leading-relaxed text-[var(--lp-muted)] ${bocePackCopy}`}
        />
      </div>
    </BoceSectionShell>
  );
}
