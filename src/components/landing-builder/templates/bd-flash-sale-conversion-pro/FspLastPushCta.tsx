"use client";

import { Flame, MessageCircle, ShoppingBag } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { FspSectionShell } from "./FspSectionShell";
import {
  fspCtaPrimary,
  fspCtaOutlineOnDark,
  fspH2,
  fspChapter,
} from "./fsp-layout";
import { fspCheckoutHref, fspSectionEyebrow } from "./fsp-utils";

type Block = Extract<LandingBlock, { type: "cta" }>;

/**
 * FSP Last Push CTA — the page's final emotional close.
 *
 * Visual recipe:
 *  - Inkwell tone (dark slate, calm but premium) — gives the close a
 *    "decisive moment" weight, NOT another energy band (the stock
 *    urgency section already saturated the page)
 *  - Centered single column with HUGE display headline
 *  - Two action paths: dominant red ORDER (primary intent) and quiet
 *    WhatsApp outline (low-pressure off-ramp for hesitant buyers)
 *  - Three-pill assurance row under the CTAs: COD · 7-day return · 1
 *    minute checkout
 *
 * The WhatsApp link uses the page settings' `whatsappNumber` so it
 * always routes correctly per tenant. No tenant-side override required.
 */
export function FspLastPushCta({
  block,
  checkoutAnchorId,
  whatsappNumber,
  locale,
}: {
  block: Block;
  checkoutAnchorId: string | null;
  whatsappNumber: string;
  locale: LandingThemeLocale;
}) {
  const href = fspCheckoutHref(checkoutAnchorId);
  const waDigits = whatsappNumber.replace(/\D/g, "");
  const waHref = `https://wa.me/${waDigits}`;
  const primaryLabel =
    block.ctaLabel?.trim() || (locale === "bn" ? "এখনই অর্ডার করুন" : "Order now");
  const whatsappLabel =
    locale === "bn" ? "WhatsApp এ জিজ্ঞেস করুন" : "Ask on WhatsApp";

  const assurances =
    locale === "bn"
      ? ["ক্যাশ অন ডেলিভারি", "৭ দিন রিটার্ন", "১ মিনিটে চেকআউট"]
      : ["Cash on delivery", "7-day returns", "1-minute checkout"];

  return (
    <FspSectionShell tone="inkwell" breath>
      <div className="mx-auto max-w-3xl text-center" data-maslama-vc="last-push">
        <p className={`${fspChapter} justify-center text-[#FACC15]`}>
          <Flame className="h-3.5 w-3.5" aria-hidden />
          {fspSectionEyebrow(locale, "last-push")}
        </p>
        <h2
          className={`${fspH2} mt-4 text-white`}
          style={{ lineHeight: locale === "bn" ? 1.2 : 1.06 }}
        >
          {block.heading}
        </h2>
        {block.body ? (
          <p className="mx-auto mt-5 max-w-prose text-[15.5px] text-white/80 sm:text-[16.5px]">
            {block.body}
          </p>
        ) : null}

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href={href} className={fspCtaPrimary}>
            <ShoppingBag className="h-4 w-4" aria-hidden />
            {primaryLabel}
          </a>
          <a href={waHref} className={fspCtaOutlineOnDark}>
            <MessageCircle className="h-4 w-4 text-[#FACC15]" aria-hidden />
            {whatsappLabel}
          </a>
        </div>

        <ul className="mt-7 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          {assurances.map((label) => (
            <li
              key={label}
              className="inline-flex items-center gap-1.5 font-display text-[12px] font-extrabold uppercase tracking-[0.14em] text-white/70"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#FACC15]" aria-hidden />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </FspSectionShell>
  );
}
