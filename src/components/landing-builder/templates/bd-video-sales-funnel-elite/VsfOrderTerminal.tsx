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
import { VsfSectionShell } from "./VsfSectionShell";
import {
  vsfChapter,
  vsfCheckoutBottomMobile,
  vsfEditorRemovePad,
  vsfEditorRemovePadCard,
  vsfH2,
} from "./vsf-layout";
import {
  vsfDefaultCheckoutNextSteps,
  vsfDefaultCheckoutTrustChips,
  vsfResolveStringList,
} from "./vsf-utils";

type Block = Extract<LandingBlock, { type: "checkout" }>;

export function VsfOrderTerminal({
  block,
  product,
  settings,
  landingPageId,
  preview,
  cartOpen,
  setCartOpen,
  cart,
  setCart,
  locale = "bn",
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
      ? "Secure Checkout · ক্যাশ অন ডেলিভারি · ভিডিওতে যা দেখেছেন সেটাই পাবেন"
      : "Secure Checkout · COD · You get what you saw in the video";
  const ribbon = block.ribbonHeading?.trim() || defaultRibbon;
  const stepLabelDefault =
    locale === "bn" ? "ধাপ ৩ · অর্ডার সম্পন্ন" : "Step 3 · Complete order";
  const premiumCheckoutDefault =
    locale === "bn" ? "প্রিমিয়াম চেকআউট" : "Premium checkout";
  const footerNoteDefault =
    locale === "bn"
      ? "অর্ডার দেওয়ার পর কনফার্মেশন কল — কোনো অগ্রিম পেমেন্ট নয়।"
      : "Confirmation call after you order — no advance payment.";
  const reassuranceDefaults = vsfDefaultCheckoutTrustChips(locale);
  const reassurances = vsfResolveStringList(block.trustChips, reassuranceDefaults, editing);
  const reassuranceIcons = [Wallet, Truck, ShieldCheck, CheckCircle2] as const;
  const nextStepDefaults = vsfDefaultCheckoutNextSteps(locale);
  const nextSteps = vsfResolveStringList(block.steps, nextStepDefaults, editing);
  const nextStepIcons = [PhoneCall, Truck, CheckCircle2] as const;
  const nextStepsHeadingDefault =
    locale === "bn" ? "অর্ডারের পর কী হবে" : "What happens next";

  const checkoutProductKey = `${product.id}:${productEffectivePrice(product)}:${product.variants[0]?.label ?? product.name}`;

  return (
    <VsfSectionShell tone="terminal" breath>
      <div
        className={`mx-auto max-w-2xl ${vsfCheckoutBottomMobile} md:pb-0`}
        data-maslama-vc="checkout"
      >
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/40 bg-white/8 px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#38BDF8] backdrop-blur">
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionLabel"
              value={block.sectionLabel?.trim() || stepLabelDefault}
              placeholder={stepLabelDefault}
              ariaLabel="Checkout step label"
            />
          </span>
          <p className={`${vsfChapter} mt-4 justify-center text-[#FACC15]`}>
            <Lock className="h-3.5 w-3.5" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={block.sectionEyebrow?.trim() || premiumCheckoutDefault}
              placeholder={premiumCheckoutDefault}
              ariaLabel="Checkout section eyebrow"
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
              className={`${vsfH2} mt-3 text-white`}
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.08 }}
            />
          ) : null}
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {reassurances.map(({ value, pathIndex }) => {
            const Icon = reassuranceIcons[pathIndex % reassuranceIcons.length] ?? Wallet;
            return (
              <li
                key={pathIndex}
                className={`relative flex flex-col items-center gap-2 rounded-2xl border border-white/12 bg-white/6 px-3 py-3 text-center ${editing ? vsfEditorRemovePadCard : ""}`}
              >
                <RemoveItemButton blockId={block.id} arrayPath="trustChips" index={pathIndex} />
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F97316] text-white">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`trustChips.${pathIndex}`}
                  value={value}
                  placeholder="Reassurance"
                  ariaLabel={`Checkout reassurance ${pathIndex + 1}`}
                  className="font-display text-[11px] font-extrabold text-white"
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

        <div className="mt-10 overflow-hidden rounded-[26px] border-2 border-[#38BDF8]/45 bg-white text-[#111827] shadow-[0_36px_70px_-22px_rgba(0,0,0,0.6)]">
          <div className="flex items-center justify-center gap-2 bg-[#111827] px-4 py-3 text-white">
            <Lock className="h-4 w-4 text-[#FACC15]" aria-hidden />
            <EditableText
              as="p"
              blockId={block.id}
              path="ribbonHeading"
              value={ribbon}
              placeholder={defaultRibbon}
              ariaLabel="Checkout ribbon heading"
              className="font-display text-[11px] font-extrabold uppercase tracking-[0.14em] sm:text-[12px]"
            />
          </div>
          <div className="h-1 w-full bg-[repeating-linear-gradient(90deg,#38BDF8_0_12px,#F97316_12px_24px,#FACC15_24px_36px)]" aria-hidden />
          <div className="px-3 py-5 sm:px-6 [&_section]:max-w-none [&_section]:px-0 [&_section]:py-0">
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

        <div className="mt-8 rounded-[22px] border border-white/12 bg-white/6 p-5 text-white">
          <EditableText
            as="p"
            blockId={block.id}
            path="subheading"
            value={block.subheading?.trim() || nextStepsHeadingDefault}
            placeholder={nextStepsHeadingDefault}
            ariaLabel="Next steps heading"
            className="font-display text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#FACC15]"
          />
          <ol className="mt-3 grid gap-3 sm:grid-cols-3">
            {nextSteps.map((s, i) => {
              const Icon = nextStepIcons[i % nextStepIcons.length] ?? PhoneCall;
              return (
                <li
                  key={s.pathIndex}
                  className={`relative flex items-center gap-2.5 rounded-2xl bg-white/8 px-3 py-2.5 ring-1 ring-inset ring-white/12 ${editing ? vsfEditorRemovePad : ""}`}
                >
                  <RemoveItemButton blockId={block.id} arrayPath="steps" index={s.pathIndex} />
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F97316] font-display text-[11px] font-black tabular-nums text-white">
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
    </VsfSectionShell>
  );
}
