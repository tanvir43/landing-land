"use client";

import type { Dispatch, SetStateAction } from "react";
import {
  CheckCircle2,
  Lock,
  PhoneCall,
  ShieldCheck,
  Truck,
  Wallet,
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
import { FspSectionShell } from "./FspSectionShell";
import {
  fspChapter,
  fspCheckoutBottomMobile,
  fspDiagonalStripeThin,
  fspH2,
} from "./fsp-layout";
import {
  fspDefaultCheckoutNextSteps,
  fspDefaultCheckoutTrustChips,
  fspResolveStringList,
} from "./fsp-utils";

type Block = Extract<LandingBlock, { type: "checkout" }>;

/**
 * FSP Order Terminal — premium checkout shell with reassurance + urgency.
 */
export function FspOrderTerminal({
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
      ? "Secure Checkout · ক্যাশ অন ডেলিভারি · ১০০% অরিজিনাল"
      : "Secure Checkout · Cash on Delivery · 100% Authentic";
  const ribbon = block.ribbonHeading?.trim() || defaultRibbon;

  const stepLabelDefault = locale === "bn" ? "ধাপ ৩ এর ৩ · চেকআউট" : "Step 3 of 3 · Checkout";
  const secureCheckoutDefault = locale === "bn" ? "নিরাপদ চেকআউট" : "Secure checkout";
  const nextStepsHeadingDefault =
    locale === "bn" ? "অর্ডারের পর কী হবে" : "What happens next";
  const footerNoteDefault =
    locale === "bn"
      ? "অর্ডার দেওয়ার পরে আমাদের প্রতিনিধি কনফার্মেশনের জন্য কল দেবে। কোনো অগ্রিম পেমেন্ট লাগবে না।"
      : "Our team will call to confirm your order after you submit. No advance payment needed.";

  const reassuranceDefaults = fspDefaultCheckoutTrustChips(locale);
  const reassurances = fspResolveStringList(block.trustChips, reassuranceDefaults, editing);
  const reassuranceIcons = [Wallet, Truck, ShieldCheck, CheckCircle2] as const;

  const nextStepDefaults = fspDefaultCheckoutNextSteps(locale);
  const nextSteps = fspResolveStringList(block.steps, nextStepDefaults, editing);
  const nextStepIcons = [PhoneCall, Truck, CheckCircle2] as const;

  const checkoutProductKey = `${product.id}:${productEffectivePrice(product)}:${product.variants[0]?.label ?? product.name}`;

  return (
    <FspSectionShell tone="arena" breath>
      <div
        className={`mx-auto max-w-2xl ${fspCheckoutBottomMobile} md:pb-0`}
        data-maslama-vc="checkout"
      >
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FACC15]/35 bg-white/8 px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#FACC15] backdrop-blur">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full bg-[#FACC15]"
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
          <p className={`${fspChapter} mt-4 justify-center text-[#FACC15]`}>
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
              className={`${fspH2} mt-3 text-white`}
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.08 }}
            />
          ) : null}
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          {reassurances.map(({ value, pathIndex }) => {
            const Icon = reassuranceIcons[pathIndex % reassuranceIcons.length] ?? Wallet;
            return (
              <li
                key={pathIndex}
                className="relative flex flex-col items-center gap-2 rounded-2xl border border-white/15 bg-white/8 px-3 py-3 text-center text-white shadow-[0_18px_32px_-18px_rgba(0,0,0,0.5)] backdrop-blur"
              >
                <RemoveItemButton blockId={block.id} arrayPath="trustChips" index={pathIndex} />
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FACC15] text-[#0F172A]"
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
                  className="font-display text-[11.5px] font-extrabold leading-tight text-white sm:text-[12px]"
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

        <div className="mt-10 overflow-hidden rounded-[26px] border-2 border-[#FACC15]/55 bg-white text-[#0F172A] shadow-[0_36px_70px_-22px_rgba(0,0,0,0.65),0_10px_22px_-8px_rgba(239,68,68,0.4)] ring-1 ring-inset ring-white/10">
          <div className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#0F172A] via-[#111827] to-[#0F172A] px-4 py-3 text-white">
            <Lock className="h-4 w-4 shrink-0 text-[#FACC15]" aria-hidden />
            <EditableText
              as="p"
              blockId={block.id}
              path="ribbonHeading"
              value={ribbon}
              placeholder={defaultRibbon}
              ariaLabel="Checkout ribbon heading"
              className="font-display text-[11px] font-extrabold uppercase tracking-[0.16em] sm:text-[12px]"
            />
          </div>
          <div className={fspDiagonalStripeThin} aria-hidden />
          <div className="fsp-checkout-inner px-3 py-5 sm:px-6 [&_section]:max-w-none [&_section]:px-0 [&_section]:py-0">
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

        <div className="mt-8 rounded-[22px] border border-white/12 bg-white/8 p-5 text-white backdrop-blur">
          <EditableText
            as="p"
            blockId={block.id}
            path="subheading"
            value={block.subheading?.trim() || nextStepsHeadingDefault}
            placeholder={nextStepsHeadingDefault}
            ariaLabel="Next steps heading"
            className="font-display text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#FACC15]"
          />
          <ol className="mt-3 grid gap-3 sm:grid-cols-3">
            {nextSteps.map((s, i) => {
              const Icon = nextStepIcons[i % nextStepIcons.length] ?? PhoneCall;
              return (
                <li
                  key={s.pathIndex}
                  className="relative flex items-center gap-2.5 rounded-2xl bg-white/8 px-3 py-2.5 ring-1 ring-inset ring-white/12"
                >
                  <RemoveItemButton blockId={block.id} arrayPath="steps" index={s.pathIndex} />
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#FACC15] font-display text-[11px] font-black tabular-nums text-[#0F172A]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex min-w-0 flex-1 items-center gap-1.5 font-display text-[12px] font-extrabold text-white">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[#FACC15]" aria-hidden />
                    <EditableText
                      as="span"
                      blockId={block.id}
                      path={`steps.${s.pathIndex}`}
                      value={s.value}
                      placeholder="Next step"
                      ariaLabel={`Next step ${s.pathIndex + 1}`}
                    />
                  </span>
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
          className="mt-6 text-center text-[12px] text-white/72"
        />
      </div>
    </FspSectionShell>
  );
}
