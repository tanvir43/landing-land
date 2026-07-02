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
import { TbsSectionShell } from "./TbsSectionShell";
import { tbsChapter, tbsCtaPrimary, tbsGuaranteeTile, tbsH2, tbsPackCopy } from "./tbs-layout";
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
  const animate = tbsAnimateEntrance(preview, reduced, previewViewport);
  const items = block.items;
  if (items.length === 0) return null;

  const href = tbsCheckoutHref(checkoutAnchorId);
  const cta =
    locale === "bn" ? "নিরাপদে অর্ডার করুন" : "Order with confidence";
  const subline =
    locale === "bn"
      ? "আমরা আপনার শান্তি নিশ্চিত করি — মান, নিরাপত্তা ও সহজ রিটার্ন একসাথে।"
      : "We protect your peace of mind — quality, safety, and easy returns together.";

  return (
    <TbsSectionShell tone="meadow" breath>
      <div className="@container min-w-0 text-center" data-maslama-vc="quality-guarantee">
        <p className={`${tbsChapter} justify-center !text-[#FDE68A]`}>
          {tbsSectionEyebrow(locale, "quality-guarantee")}
        </p>
        {block.heading ? (
          <h2
            className={`${tbsH2} mt-3 text-white`}
            style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
          >
            {block.heading}
          </h2>
        ) : null}
        <p className="mx-auto mt-4 max-w-2xl text-[14px] leading-relaxed text-white/80">
          {subline}
        </p>

        <div className="mt-10 grid grid-cols-1 gap-3 @sm:grid-cols-2 @sm:gap-4 @5xl:grid-cols-4">
          {items.map((it, i) => {
            const Icon = pickIcon(i, it.label);
            return (
              <motion.div
                key={i}
                className={`${tbsGuaranteeTile} w-full min-w-0 !border-white/15 !bg-white/10 text-center backdrop-blur-sm`}
                initial={animate ? { opacity: 0, y: 12 } : false}
                whileInView={animate ? { opacity: 1, y: 0 } : undefined}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: i * 0.05 }}
              >
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F59E0B] text-[#1C1917]">
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
                <p
                  className={`mt-3 font-display text-2xl font-bold tabular-nums text-white sm:text-[1.75rem] ${tbsPackCopy}`}
                >
                  {it.value}
                  {it.suffix ? (
                    <span className="ml-0.5 text-base font-semibold text-[#FDE68A]">
                      {it.suffix}
                    </span>
                  ) : null}
                </p>
                <p
                  className={`mt-2 min-w-0 px-1 text-[12px] font-semibold leading-snug text-white/80 ${tbsPackCopy} ${
                    locale === "en" ? "uppercase tracking-[0.12em]" : ""
                  }`}
                >
                  {it.label}
                </p>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-10 flex justify-center">
          <a href={href} className={`${tbsCtaPrimary} max-w-md !bg-white !text-[#166534] hover:!bg-[#FEFCE8]`}>
            <ShoppingBag className="h-4 w-4" aria-hidden />
            {cta}
          </a>
        </div>
      </div>
    </TbsSectionShell>
  );
}
