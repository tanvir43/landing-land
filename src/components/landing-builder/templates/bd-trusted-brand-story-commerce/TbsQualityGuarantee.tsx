"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ShieldCheck,
  RefreshCcw,
  Heart,
  Headphones,
  ShoppingBag,
} from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { TbsSectionShell } from "./TbsSectionShell";
import { tbsChapter, tbsCtaPrimary, tbsGuaranteeTile, tbsH2, tbsPackCopy } from "./tbs-layout";
import {
  editableLinkClickGuard,
  editableLinkMouseDownGuard,
} from "@/components/landing-builder/edit/editable-link-guard";
import { tbsAnimateEntrance, tbsCheckoutHref, tbsSectionEyebrow } from "./tbs-utils";

type Block = Extract<LandingBlock, { type: "metrics" }>;

const ICONS: ComponentType<SVGProps<SVGSVGElement>>[] = [
  ShieldCheck,
  RefreshCcw,
  Heart,
  Headphones,
];

function pickIcon(i: number, label: string): ComponentType<SVGProps<SVGSVGElement>> {
  if (/(return|রিটার্ন|refund|ফেরত)/i.test(label)) return RefreshCcw;
  if (/(satisfaction|সন্তুষ্ট|খুশি|rating)/i.test(label)) return Heart;
  if (/(support|সাপোর্ট|hour|ঘণ্টা|hotline)/i.test(label)) return Headphones;
  if (/(safe|নিরাপদ|quality|মান|check)/i.test(label)) return ShieldCheck;
  return ICONS[i % ICONS.length] ?? ShieldCheck;
}

/**
 * Quality guarantee — calm reassurance band before checkout.
 * No urgency pings, no scarcity copy.
 */
export function TbsQualityGuarantee({
  block,
  locale,
  checkoutAnchorId,
  preview,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  checkoutAnchorId: string | null;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const editing = Boolean(useEditController());
  const animate = tbsAnimateEntrance(preview, reduced, previewViewport);
  const items = block.items;
  if (items.length === 0) return null;

  const href = tbsCheckoutHref(checkoutAnchorId);
  const ctaDefault = locale === "bn" ? "নিরাপদে অর্ডার করুন" : "Order with confidence";
  const sublineDefault =
    locale === "bn"
      ? "আমরা আপনার শান্তি নিশ্চিত করি — মান, নিরাপত্তা ও সহজ রিটার্ন একসাথে।"
      : "We protect your peace of mind — quality, safety, and easy returns together.";

  return (
    <TbsSectionShell tone="meadow" breath>
      <div className="@container min-w-0 text-center" data-maslama-vc="quality-guarantee">
        <p className={`${tbsChapter} justify-center !text-[#FDE68A]`}>
          <EditableText
            as="span"
            blockId={block.id}
            path="sectionEyebrow"
            value={
              block.sectionEyebrow?.trim() ||
              tbsSectionEyebrow(locale, "quality-guarantee")
            }
            placeholder={tbsSectionEyebrow(locale, "quality-guarantee")}
            ariaLabel="Quality guarantee section eyebrow"
          />
        </p>
        {block.heading?.trim() || editing ? (
          <EditableText
            as="h2"
            blockId={block.id}
            path="heading"
            value={block.heading}
            hideWhenEmpty={!editing}
            placeholder="Section heading"
            ariaLabel="Quality guarantee heading"
            className={`${tbsH2} mt-3 text-white`}
            style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
          />
        ) : null}
        <EditableText
          as="p"
          blockId={block.id}
          path="subheading"
          value={block.subheading?.trim() || sublineDefault}
          placeholder={sublineDefault}
          ariaLabel="Quality guarantee subline"
          className="mx-auto mt-4 max-w-2xl text-[14px] leading-relaxed text-white/80"
        />

        <div className="mt-10 grid grid-cols-1 gap-3 @sm:grid-cols-2 @sm:gap-4 @5xl:grid-cols-4">
          {items.map((it, i) => {
            const Icon = pickIcon(i, it.label);
            return (
              <motion.div
                key={i}
                className={`${tbsGuaranteeTile} relative w-full min-w-0 !border-white/15 !bg-white/10 text-center backdrop-blur-sm`}
                initial={animate ? { opacity: 0, y: 12 } : false}
                whileInView={animate ? { opacity: 1, y: 0 } : undefined}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: i * 0.05 }}
              >
                <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F59E0B] text-[#1C1917]">
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
                <p
                  className={`mt-3 font-display text-2xl font-bold tabular-nums text-white sm:text-[1.75rem] ${tbsPackCopy}`}
                >
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path={`items.${i}.value`}
                    value={it.value}
                    placeholder="00"
                    ariaLabel={`Guarantee ${i + 1} value`}
                  />
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path={`items.${i}.suffix`}
                    value={it.suffix}
                    hideWhenEmpty
                    placeholder="+"
                    ariaLabel={`Guarantee ${i + 1} suffix`}
                    className="ml-0.5 text-base font-semibold text-[#FDE68A]"
                  />
                </p>
                <EditableText
                  as="p"
                  blockId={block.id}
                  path={`items.${i}.label`}
                  value={it.label}
                  placeholder="Label"
                  ariaLabel={`Guarantee ${i + 1} label`}
                  className={`mt-2 min-w-0 px-1 text-[12px] font-semibold leading-snug text-white/80 ${tbsPackCopy} ${
                    locale === "en" ? "uppercase tracking-[0.12em]" : ""
                  }`}
                />
              </motion.div>
            );
          })}
        </div>

        <div className="mt-6 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ value: "00", label: "Label" }}
            label="Add stat"
          />
        </div>

        <div className="mt-10 flex justify-center">
          <a
            href={href}
            className={`${tbsCtaPrimary} max-w-md !bg-white !text-[#166534] hover:!bg-[#FEFCE8]`}
            onMouseDown={(e) => editableLinkMouseDownGuard(editing, e)}
            onClick={(e) => editableLinkClickGuard(editing, e)}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="ctaLabel"
              value={block.ctaLabel?.trim() || ctaDefault}
              placeholder={ctaDefault}
              ariaLabel="Quality guarantee CTA"
            />
          </a>
        </div>
      </div>
    </TbsSectionShell>
  );
}
