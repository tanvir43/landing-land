"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles, Truck, Package, Calendar, Star, ShoppingBag } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { BoceSectionShell } from "./BoceSectionShell";
import { boceChapter, boceCtaPrimary, boceH2, bocePackCopy } from "./boce-layout";
import { boceAnimateEntrance, boceCheckoutHref, boceSectionEyebrow } from "./boce-utils";

type Block = Extract<LandingBlock, { type: "metrics" }>;

const ICONS = [Package, Calendar, Truck, Star] as const;

function pickIcon(i: number, label: string): ComponentType<SVGProps<SVGSVGElement>> {
  const l = label.toLowerCase();
  if (/(rating|star|রেটিং|★)/i.test(label)) return Star;
  if (/(pack|stock|left|বাকি|প্যাক|stock)/i.test(label)) return Package;
  if (/(day|season|month|দিন|সিজন)/i.test(l)) return Calendar;
  if (/(hour|delivery|ডেলিভারি|ঘণ্টা|min)/i.test(label)) return Truck;
  return ICONS[i % ICONS.length] ?? Package;
}

/**
 * Harvest Urgency — limited harvest / seasonal stock / delivery timing.
 *
 * Inverted dark-forest band creates sharp visual contrast with the
 * surrounding leaf/cream sections so the urgency lands instantly. Each
 * metric tile is a glass-on-forest card with a pulsing live dot beside
 * the value (implies "live data" without faking a real-time stream).
 *
 * The section ends with a single dominant CTA — by this point in the
 * scroll, the buyer has seen product, trust, comparison rationale, and
 * proof. The urgency band is the "act now" inflection.
 */
export function BoceHarvestUrgency({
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
  const animate = boceAnimateEntrance(preview, reduced, previewViewport);
  const items = block.items;
  if (items.length === 0) return null;

  const href = boceCheckoutHref(checkoutAnchorId);
  const cta = locale === "bn" ? "এখনই অর্ডার করুন" : "Order now";
  const subline =
    locale === "bn"
      ? "প্রতি সিজনে আমরা সীমিত পরিমাণে হারভেস্ট করি — শেষ হলে পরের সিজন পর্যন্ত অপেক্ষা।"
      : "We harvest only a limited quantity per season — once it sells out, you'll wait until next season.";

  return (
    <BoceSectionShell tone="forest" breath>
      <div className="@container min-w-0" data-maslama-vc="harvest-urgency">
        <div className="flex flex-col items-center text-center">
          <p
            className={`${boceChapter} justify-center !text-[color-mix(in_srgb,var(--lp-accent)_70%,#ffffff)]`}
          >
            <span className="relative flex h-2 w-2">
              <span
                className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--lp-accent)] opacity-75"
                aria-hidden
              />
              <span
                className="relative inline-flex h-2 w-2 rounded-full bg-[var(--lp-accent)]"
                aria-hidden
              />
            </span>
            {boceSectionEyebrow(locale, "harvest-urgency")}
          </p>
          {block.heading ? (
            <h2
              className={`${boceH2} mt-3 !text-[color-mix(in_srgb,#ffffff_94%,var(--lp-accent))]`}
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
            >
              {block.heading}
            </h2>
          ) : null}
          <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-[color-mix(in_srgb,#ffffff_75%,transparent)]">
            {subline}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-3 @sm:grid-cols-2 @sm:gap-4 @5xl:grid-cols-4">
          {items.map((it, i) => {
            const Icon = pickIcon(i, it.label);
            return (
              <motion.div
                key={i}
                className="relative flex w-full min-w-0 flex-col items-center gap-3 rounded-3xl border border-white/10 bg-white/[0.06] px-4 py-5 text-center backdrop-blur-sm"
                initial={animate ? { opacity: 0, y: 14 } : false}
                whileInView={animate ? { opacity: 1, y: 0 } : undefined}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, ease: "easeOut", delay: i * 0.06 }}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--lp-accent)] text-[var(--lp-accent-ink)] shadow-[0_10px_22px_-8px_color-mix(in_srgb,var(--lp-accent)_55%,transparent)]">
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
                <p
                  className={`font-display text-2xl font-extrabold tabular-nums text-white sm:text-3xl ${bocePackCopy}`}
                >
                  {it.value}
                  {it.suffix ? (
                    <span className="ml-0.5 text-base font-bold text-[var(--lp-accent)]">
                      {it.suffix}
                    </span>
                  ) : null}
                </p>
                <p
                  className={`min-w-0 px-1 text-[12px] font-bold leading-snug text-white/80 ${bocePackCopy} ${
                    locale === "en" ? "uppercase tracking-[0.14em]" : ""
                  }`}
                >
                  {it.label}
                </p>
                <span
                  className="absolute right-3 top-3 flex h-1.5 w-1.5 rounded-full bg-[var(--lp-accent)] shadow-[0_0_0_4px_color-mix(in_srgb,var(--lp-accent)_28%,transparent)]"
                  aria-hidden
                />
              </motion.div>
            );
          })}
        </div>

        <div className="mt-10 flex justify-center">
          <a href={href} className={`${boceCtaPrimary} max-w-md`}>
            <ShoppingBag className="h-4 w-4" aria-hidden />
            {cta}
            <Sparkles className="h-4 w-4 opacity-80" aria-hidden />
          </a>
        </div>
      </div>
    </BoceSectionShell>
  );
}
