"use client";

import { Flame, MessageCircle, ShoppingBag } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { FspSectionShell } from "./FspSectionShell";
import {
  fspCtaPrimary,
  fspCtaOutlineOnDark,
  fspH2,
  fspChapter,
} from "./fsp-layout";
import {
  fspCheckoutHref,
  fspDefaultLastPushAssurances,
  fspResolveStringList,
  fspSectionEyebrow,
} from "./fsp-utils";

type Block = Extract<LandingBlock, { type: "cta" }>;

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
  const editing = Boolean(useEditController());
  const waDigits = whatsappNumber.replace(/\D/g, "");
  const waHref = `https://wa.me/${waDigits}`;
  const primaryLabel =
    block.ctaLabel?.trim() || (locale === "bn" ? "এখনই অর্ডার করুন" : "Order now");
  const whatsappDefault =
    locale === "bn" ? "WhatsApp এ জিজ্ঞেস করুন" : "Ask on WhatsApp";
  const assuranceDefaults = fspDefaultLastPushAssurances(locale);
  const assurances = fspResolveStringList(block.trustChips, assuranceDefaults, editing);

  return (
    <FspSectionShell tone="inkwell" breath>
      <div className="mx-auto max-w-3xl text-center" data-maslama-vc="last-push">
        <p className={`${fspChapter} justify-center text-[#FACC15]`}>
          <Flame className="h-3.5 w-3.5" aria-hidden />
          <EditableText
            as="span"
            blockId={block.id}
            path="sectionEyebrow"
            value={block.sectionEyebrow?.trim() || fspSectionEyebrow(locale, "last-push")}
            placeholder={fspSectionEyebrow(locale, "last-push")}
            ariaLabel="Last push section eyebrow"
          />
        </p>
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          placeholder="CTA heading"
          ariaLabel="Last push heading"
          className={`${fspH2} mt-4 text-white`}
          style={{ lineHeight: locale === "bn" ? 1.2 : 1.06 }}
        />
        {block.body || editing ? (
          <EditableText
            as="p"
            blockId={block.id}
            path="body"
            value={block.body}
            hideWhenEmpty={!editing}
            multiline
            placeholder="Supporting text"
            ariaLabel="Last push body"
            className="mx-auto mt-5 max-w-prose text-[15.5px] text-white/80 sm:text-[16.5px]"
          />
        ) : null}

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href={href} className={fspCtaPrimary}>
            <ShoppingBag className="h-4 w-4" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="ctaLabel"
              value={primaryLabel}
              placeholder={locale === "bn" ? "এখনই অর্ডার করুন" : "Order now"}
              ariaLabel="Last push button label"
            />
          </a>
          <a href={waHref} className={fspCtaOutlineOnDark}>
            <MessageCircle className="h-4 w-4 text-[#FACC15]" aria-hidden />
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

        <ul className="mt-7 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          {assurances.map(({ value, pathIndex }) => (
            <li
              key={pathIndex}
              className="relative inline-flex items-center gap-1.5 font-display text-[12px] font-extrabold uppercase tracking-[0.14em] text-white/70"
            >
              <RemoveItemButton blockId={block.id} arrayPath="trustChips" index={pathIndex} />
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#FACC15]" aria-hidden />
              <EditableText
                as="span"
                blockId={block.id}
                path={`trustChips.${pathIndex}`}
                value={value}
                placeholder="Assurance"
                ariaLabel={`Last push assurance ${pathIndex + 1}`}
              />
            </li>
          ))}
        </ul>
        {editing ? (
          <div className="mt-3 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="trustChips"
              item="Assurance"
              label="Add assurance"
            />
          </div>
        ) : null}
      </div>
    </FspSectionShell>
  );
}
