"use client";

import type { Dispatch, SetStateAction } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { CartLine, LandingProduct, LandingSettings } from "@/components/landing/types";
import { CheckoutBlock } from "@/components/landing-builder/blocks/CheckoutBlock";
import { lbcCheckoutBottomMobile, lbcH2 } from "./lbc-layout";
import { LbcSectionShell } from "./LbcSectionShell";

type CheckoutBlockT = Extract<LandingBlock, { type: "checkout" }>;

export function LbcEliteCheckout({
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
  block: CheckoutBlockT;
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
  const ribbon =
    block.ribbonHeading?.trim() ||
    (locale === "bn"
      ? "নিরাপদ · বিচক্ষণ · কনসিয়ার্জ সাপোর্ট"
      : "Secure · discreet · concierge support");

  const reassurances =
    locale === "bn"
      ? ["দ্রুত নিশ্চিতকরণ", "গোপনীয়তা", "অ্যাটেলিয়ার যত্ন"]
      : ["Swift confirmation", "Privacy assured", "Atelier care"];

  return (
    <LbcSectionShell tone="secure" breath>
      <div
        className={`mx-auto max-w-lg md:max-w-xl ${lbcCheckoutBottomMobile} md:pb-0`}
        data-maslama-vc="checkout"
      >
        {block.heading ? (
          <h2 className={`${lbcH2} text-center font-display`}>{block.heading}</h2>
        ) : null}

        <ul className="mt-8 flex flex-wrap justify-center gap-3">
          {reassurances.map((label) => (
            <li
              key={label}
              className="inline-flex items-center gap-1.5 border border-[var(--lp-border)]/60 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--lp-muted)]"
            >
              <ShieldCheck className="h-3 w-3 text-[var(--lp-accent)]" aria-hidden />
              {label}
            </li>
          ))}
        </ul>

        <div className="mt-10 overflow-hidden border border-[var(--lp-border)]/60 bg-[var(--lp-surface)]/60 shadow-[0_32px_64px_-36px_rgba(0,0,0,0.45)]">
          <div className="flex items-center justify-center gap-2 border-b border-[var(--lp-border)]/50 bg-[color-mix(in_srgb,var(--lp-accent)_6%,var(--lp-surface))] px-4 py-3.5">
            <Lock className="h-4 w-4 shrink-0 text-[var(--lp-accent)]" aria-hidden />
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--lp-muted)]">
              {ribbon}
            </p>
          </div>
          <div className="lbc-checkout-inner px-3 py-5 sm:px-6 [&_section]:max-w-none [&_section]:px-0 [&_section]:py-0">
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
            />
          </div>
        </div>
      </div>
    </LbcSectionShell>
  );
}
