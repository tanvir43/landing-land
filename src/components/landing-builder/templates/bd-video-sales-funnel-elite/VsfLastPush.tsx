"use client";

import { Play, MessageCircle, ShoppingBag } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { VsfSectionShell } from "./VsfSectionShell";
import { vsfCtaOutlineOnDark, vsfCtaPrimary, vsfChapter, vsfH2 } from "./vsf-layout";
import { vsfCheckoutHref, vsfSectionEyebrow } from "./vsf-utils";

type Block = Extract<LandingBlock, { type: "cta" }>;

export function VsfLastPush({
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
  const href = vsfCheckoutHref(checkoutAnchorId);
  const waDigits = whatsappNumber.replace(/\D/g, "");
  const waHref = `https://wa.me/${waDigits}`;
  const primaryLabel =
    block.ctaLabel?.trim() || (locale === "bn" ? "এখনই অর্ডার করুন" : "Order now");

  return (
    <VsfSectionShell tone="ink" breath>
      <div className="mx-auto max-w-3xl text-center" data-maslama-vc="last-push">
        <p className={`${vsfChapter} justify-center text-[#38BDF8]`}>
          <Play className="h-3.5 w-3.5" aria-hidden />
          {vsfSectionEyebrow(locale, "last-push")}
        </p>
        <h2
          className={`${vsfH2} mt-4 text-white`}
          style={{ lineHeight: locale === "bn" ? 1.2 : 1.06 }}
        >
          {block.heading}
        </h2>
        {block.body ? (
          <p className="mx-auto mt-5 max-w-prose text-[15px] text-white/80">{block.body}</p>
        ) : null}
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <a href={href} className={vsfCtaPrimary}>
            <ShoppingBag className="h-4 w-4" aria-hidden />
            {primaryLabel}
          </a>
          <a href={waHref} className={vsfCtaOutlineOnDark}>
            <MessageCircle className="h-4 w-4" aria-hidden />
            {locale === "bn" ? "WhatsApp এ জিজ্ঞেস করুন" : "Ask on WhatsApp"}
          </a>
        </div>
      </div>
    </VsfSectionShell>
  );
}
