"use client";

import type { Dispatch, SetStateAction } from "react";
import {
  CheckCircle2,
  Flame,
  Lock,
  PhoneCall,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { CartLine, LandingProduct, LandingSettings } from "@/components/landing/types";
import { CheckoutBlock } from "@/components/landing-builder/blocks/CheckoutBlock";
import { FspSectionShell } from "./FspSectionShell";
import {
  fspBadgeStock,
  fspChapter,
  fspCheckoutBottomMobile,
  fspDiagonalStripeThin,
  fspH2,
} from "./fsp-layout";

type Block = Extract<LandingBlock, { type: "checkout" }>;

/**
 * FSP Order Terminal — premium checkout shell with reassurance + urgency.
 *
 * The actual form is the platform's shared `CheckoutBlock`. We wrap it
 * in a "command-center" frame:
 *  - Arena tone (dark slate + diagonal stripe) so the checkout reads
 *    as the page's PEAK MOMENT, not just another section
 *  - Step indicator pill ("Step 3 of 3 · Secure checkout")
 *  - 4-up reassurance row (COD · Express · Authentic · 7-day return)
 *  - Header ribbon strip with lock icon + urgency stock chip
 *  - Form area sits on a bright paper surface inside the dark frame —
 *    instant readability + premium contrast
 *  - "What happens next" trio below the form
 *  - Final assurance line: "no advance payment"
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
  void product;
  void settings;
  const ribbon =
    block.ribbonHeading?.trim() ||
    (locale === "bn"
      ? "Secure Checkout · ক্যাশ অন ডেলিভারি · ১০০% অরিজিনাল"
      : "Secure Checkout · Cash on Delivery · 100% Authentic");

  const reassurances =
    locale === "bn"
      ? [
          { icon: Wallet, label: "ক্যাশ অন ডেলিভারি" },
          { icon: Truck, label: "এক্সপ্রেস ডেলিভারি" },
          { icon: ShieldCheck, label: "১০০% অরিজিনাল" },
          { icon: CheckCircle2, label: "৭ দিন রিটার্ন" },
        ]
      : [
          { icon: Wallet, label: "Cash on delivery" },
          { icon: Truck, label: "Express delivery" },
          { icon: ShieldCheck, label: "100% authentic" },
          { icon: CheckCircle2, label: "7-day returns" },
        ];

  const stepLabel = locale === "bn" ? "ধাপ ৩ এর ৩ · চেকআউট" : "Step 3 of 3 · Checkout";

  const nextSteps =
    locale === "bn"
      ? [
          { icon: PhoneCall, label: "১৫ মিনিটে কনফার্মেশন কল" },
          { icon: Truck, label: "প্যাক ও ডিসপ্যাচ" },
          { icon: CheckCircle2, label: "হাতে পেয়ে পেমেন্ট" },
        ]
      : [
          { icon: PhoneCall, label: "15-min confirmation call" },
          { icon: Truck, label: "Packed & dispatched" },
          { icon: CheckCircle2, label: "Pay on delivery" },
        ];

  const stockChipLabel =
    locale === "bn" ? "স্টক দ্রুত শেষ হচ্ছে" : "Stock running low";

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
            {stepLabel}
          </span>
          <p className={`${fspChapter} mt-4 justify-center text-[#FACC15]`}>
            <Lock className="h-3.5 w-3.5" aria-hidden />
            {locale === "bn" ? "নিরাপদ চেকআউট" : "Secure checkout"}
          </p>
          {block.heading ? (
            <h2 className={`${fspH2} mt-3 text-white`} style={{ lineHeight: locale === "bn" ? 1.22 : 1.08 }}>
              {block.heading}
            </h2>
          ) : null}
          <p className="mt-3 inline-flex">
            <span className={fspBadgeStock}>
              <Flame className="h-3 w-3" aria-hidden />
              {stockChipLabel}
            </span>
          </p>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          {reassurances.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex flex-col items-center gap-2 rounded-2xl border border-white/15 bg-white/8 px-3 py-3 text-center text-white shadow-[0_18px_32px_-18px_rgba(0,0,0,0.5)] backdrop-blur"
            >
              <span
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FACC15] text-[#0F172A]"
                aria-hidden
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="font-display text-[11.5px] font-extrabold leading-tight text-white sm:text-[12px]">
                {label}
              </span>
            </li>
          ))}
        </ul>

        {/* The premium order terminal frame */}
        <div className="mt-10 overflow-hidden rounded-[26px] border-2 border-[#FACC15]/55 bg-white text-[#0F172A] shadow-[0_36px_70px_-22px_rgba(0,0,0,0.65),0_10px_22px_-8px_rgba(239,68,68,0.4)] ring-1 ring-inset ring-white/10">
          <div className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#0F172A] via-[#111827] to-[#0F172A] px-4 py-3 text-white">
            <Lock className="h-4 w-4 shrink-0 text-[#FACC15]" aria-hidden />
            <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.16em] sm:text-[12px]">
              {ribbon}
            </p>
          </div>
          <div className={fspDiagonalStripeThin} aria-hidden />
          <div className="fsp-checkout-inner px-3 py-5 sm:px-6 [&_section]:max-w-none [&_section]:px-0 [&_section]:py-0">
            <CheckoutBlock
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

        {/* "What happens next" — emotional reassurance, post-submit clarity */}
        <div className="mt-8 rounded-[22px] border border-white/12 bg-white/8 p-5 text-white backdrop-blur">
          <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#FACC15]">
            {locale === "bn" ? "অর্ডারের পর কী হবে" : "What happens next"}
          </p>
          <ol className="mt-3 grid gap-3 sm:grid-cols-3">
            {nextSteps.map((s, i) => {
              const Icon = s.icon;
              return (
                <li
                  key={s.label}
                  className="flex items-center gap-2.5 rounded-2xl bg-white/8 px-3 py-2.5 ring-1 ring-inset ring-white/12"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#FACC15] font-display text-[11px] font-black tabular-nums text-[#0F172A]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex items-center gap-1.5 font-display text-[12px] font-extrabold text-white">
                    <Icon className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden />
                    {s.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        <p className="mt-6 text-center text-[12px] text-white/72">
          {locale === "bn"
            ? "অর্ডার দেওয়ার পরে আমাদের প্রতিনিধি কনফার্মেশনের জন্য কল দেবে। কোনো অগ্রিম পেমেন্ট লাগবে না।"
            : "Our team will call to confirm your order after you submit. No advance payment needed."}
        </p>
      </div>
    </FspSectionShell>
  );
}
