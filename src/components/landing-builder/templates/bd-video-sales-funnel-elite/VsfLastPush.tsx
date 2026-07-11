"use client";

import { Play, MessageCircle, ShoppingBag } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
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
  const editing = Boolean(useEditController());
  const waDigits = whatsappNumber.replace(/\D/g, "");
  const waHref = `https://wa.me/${waDigits}`;
  const primaryLabel =
    block.ctaLabel?.trim() || (locale === "bn" ? "এখনই অর্ডার করুন" : "Order now");
  const whatsappDefault =
    locale === "bn" ? "WhatsApp এ জিজ্ঞেস করুন" : "Ask on WhatsApp";

  return (
    <VsfSectionShell tone="ink" breath>
      <div className="mx-auto max-w-3xl text-center" data-maslama-vc="last-push">
        <p className={`${vsfChapter} justify-center text-[#38BDF8]`}>
          <Play className="h-3.5 w-3.5" aria-hidden />
          <EditableText
            as="span"
            blockId={block.id}
            path="sectionEyebrow"
            value={block.sectionEyebrow?.trim() || vsfSectionEyebrow(locale, "last-push")}
            placeholder={vsfSectionEyebrow(locale, "last-push")}
            ariaLabel="Last push section eyebrow"
          />
        </p>
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          placeholder="Section heading"
          ariaLabel="Last push heading"
          className={`${vsfH2} mt-4 text-white`}
          style={{ lineHeight: locale === "bn" ? 1.2 : 1.06 }}
        />
        {block.body?.trim() || editing ? (
          <EditableText
            as="p"
            blockId={block.id}
            path="body"
            value={block.body}
            hideWhenEmpty={!editing}
            multiline
            placeholder="Supporting text"
            ariaLabel="Last push body"
            className="mx-auto mt-5 max-w-prose text-[15px] text-white/80"
          />
        ) : null}
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <a href={href} className={vsfCtaPrimary}>
            <ShoppingBag className="h-4 w-4" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="ctaLabel"
              value={primaryLabel}
              placeholder="Order now"
              ariaLabel="Last push button label"
            />
          </a>
          <a href={waHref} className={vsfCtaOutlineOnDark}>
            <MessageCircle className="h-4 w-4" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="secondaryCtaLabel"
              value={block.secondaryCtaLabel?.trim() || whatsappDefault}
              placeholder={whatsappDefault}
              ariaLabel="WhatsApp button label"
            />
          </a>
        </div>
      </div>
    </VsfSectionShell>
  );
}
