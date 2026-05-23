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
import { VsfSectionShell } from "./VsfSectionShell";
import {
  vsfBadgeLive,
  vsfChapter,
  vsfCheckoutBottomMobile,
  vsfH2,
} from "./vsf-layout";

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
  void product;
  void settings;
  const ribbon =
    block.ribbonHeading?.trim() ||
    (locale === "bn"
      ? "Secure Checkout · ক্যাশ অন ডেলিভারি · ভিডিওতে যা দেখেছেন সেটাই পাবেন"
      : "Secure Checkout · COD · You get what you saw in the video");

  const reassurances =
    locale === "bn"
      ? [
          { icon: Wallet, label: "ক্যাশ অন ডেলিভারি" },
          { icon: Truck, label: "দ্রুত ডেলিভারি" },
          { icon: ShieldCheck, label: "অরিজিনাল গ্যারান্টি" },
          { icon: CheckCircle2, label: "৭ দিন রিটার্ন" },
        ]
      : [
          { icon: Wallet, label: "Cash on delivery" },
          { icon: Truck, label: "Fast delivery" },
          { icon: ShieldCheck, label: "Authentic guarantee" },
          { icon: CheckCircle2, label: "7-day returns" },
        ];

  const stepLabel =
    locale === "bn" ? "ধাপ ৩ · অর্ডার সম্পন্ন" : "Step 3 · Complete order";

  return (
    <VsfSectionShell tone="terminal" breath>
      <div
        className={`mx-auto max-w-2xl ${vsfCheckoutBottomMobile} md:pb-0`}
        data-maslama-vc="checkout"
      >
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/40 bg-white/8 px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#38BDF8] backdrop-blur">
            {stepLabel}
          </span>
          <p className={`${vsfChapter} mt-4 justify-center text-[#FACC15]`}>
            <Lock className="h-3.5 w-3.5" aria-hidden />
            {locale === "bn" ? "প্রিমিয়াম চেকআউট" : "Premium checkout"}
          </p>
          {block.heading ? (
            <h2
              className={`${vsfH2} mt-3 text-white`}
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.08 }}
            >
              {block.heading}
            </h2>
          ) : null}
          <p className="mt-3 inline-flex">
            <span className={vsfBadgeLive}>
              <Flame className="h-3 w-3" aria-hidden />
              {locale === "bn" ? "স্টক সীমিত" : "Limited stock"}
            </span>
          </p>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {reassurances.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex flex-col items-center gap-2 rounded-2xl border border-white/12 bg-white/6 px-3 py-3 text-center"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F97316] text-white">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <span className="font-display text-[11px] font-extrabold text-white">
                {label}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-10 overflow-hidden rounded-[26px] border-2 border-[#38BDF8]/45 bg-white text-[#111827] shadow-[0_36px_70px_-22px_rgba(0,0,0,0.6)]">
          <div className="flex items-center justify-center gap-2 bg-[#111827] px-4 py-3 text-white">
            <Lock className="h-4 w-4 text-[#FACC15]" aria-hidden />
            <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.14em] sm:text-[12px]">
              {ribbon}
            </p>
          </div>
          <div className="h-1 w-full bg-[repeating-linear-gradient(90deg,#38BDF8_0_12px,#F97316_12px_24px,#FACC15_24px_36px)]" aria-hidden />
          <div className="px-3 py-5 sm:px-6 [&_section]:max-w-none [&_section]:px-0 [&_section]:py-0">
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

        <p className="mt-6 text-center text-[12px] text-white/72">
          {locale === "bn"
            ? "অর্ডার দেওয়ার পর কনফার্মেশন কল — কোনো অগ্রিম পেমেন্ট নয়।"
            : "Confirmation call after you order — no advance payment."}
        </p>
      </div>
    </VsfSectionShell>
  );
}
