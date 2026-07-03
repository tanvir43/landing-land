"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, MessageCircle, Star } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { VsfSectionShell } from "./VsfSectionShell";
import { vsfCardReel, vsfChapter, vsfH2 } from "./vsf-layout";
import { vsfLeadingVar, vsfRevealOnScroll, vsfSectionEyebrow } from "./vsf-utils";

type Block = Extract<LandingBlock, { type: "testimonials" }>;

export function VsfProofReels({
  block,
  locale,
  preview,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const reveal = vsfRevealOnScroll(reduced, preview, previewViewport);
  const leading = vsfLeadingVar(locale);
  const items = block.items;
  if (items.length === 0) return null;
  const forceReel = previewViewport === "mobile";

  return (
    <VsfSectionShell tone="canvas" breath id="lp-customer-proof-anchor">
      <div data-maslama-vc="customer-proof">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${vsfChapter} justify-center`}>
            <MessageCircle className="h-3.5 w-3.5" aria-hidden />
            {vsfSectionEyebrow(locale, "customer-proof")}
          </p>
          {block.heading ? (
            <h2
              className={`${vsfH2} mt-3 text-[#111827]`}
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.08 }}
            >
              {block.heading}
            </h2>
          ) : null}
          {block.asideCaption ? (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#1E293B] px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#FACC15]">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
              {block.asideCaption}
            </p>
          ) : null}
        </div>

        <ul
          className={`mt-10 flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            forceReel ? "" : "md:grid md:grid-cols-2 md:gap-5 md:overflow-visible lg:grid-cols-3"
          }`}
        >
          {items.map((it, i) => (
            <motion.li
              key={i}
              className={`w-[min(72vw,16rem)] shrink-0 snap-center md:w-auto ${vsfCardReel}`}
              initial={reveal ? { opacity: 0, scale: 0.96 } : false}
              whileInView={reveal ? { opacity: 1, scale: 1 } : undefined}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="p-3">
                <LandingMediaSlot
                  slot={i % 2 === 0 ? "vsf.proof.reel" : "vsf.proof.review"}
                  src={it.imageUrl?.trim() || null}
                  alt=""
                  loading="lazy"
                  className="w-full"
                />
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="truncate font-display text-[12px] font-extrabold text-white">
                    {it.name}
                  </p>
                  <span className="inline-flex gap-0.5 text-[#FACC15]">
                    {Array.from({ length: it.rating ?? 5 }).map((_, j) => (
                      <Star key={j} className="h-3 w-3 fill-current" aria-hidden />
                    ))}
                  </span>
                </div>
                {it.body && !it.imageUrl?.trim() ? (
                  <p
                    className="mt-2 text-[12px] leading-snug text-white/75"
                    style={{ lineHeight: leading }}
                  >
                    {it.body}
                  </p>
                ) : null}
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </VsfSectionShell>
  );
}
