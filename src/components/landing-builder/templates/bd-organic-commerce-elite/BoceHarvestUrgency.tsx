"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles, Truck, Package, Calendar, Star, ShoppingBag } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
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
  const editing = Boolean(useEditController());
  const items = block.items;
  if (items.length === 0 && !editing) return null;

  const href = boceCheckoutHref(checkoutAnchorId);
  const ctaDefault = locale === "bn" ? "এখনই অর্ডার করুন" : "Order now";
  const cta = block.ctaLabel?.trim() || ctaDefault;
  const sublineDefault =
    locale === "bn"
      ? "প্রতি সিজনে আমরা সীমিত পরিমাণে হারভেস্ট করি — শেষ হলে পরের সিজন পর্যন্ত অপেক্ষা।"
      : "We harvest only a limited quantity per season — once it sells out, you'll wait until next season.";
  const subline = block.subheading?.trim() || sublineDefault;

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
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={block.sectionEyebrow?.trim() || boceSectionEyebrow(locale, "harvest-urgency")}
              placeholder={boceSectionEyebrow(locale, "harvest-urgency")}
              ariaLabel="Harvest urgency section eyebrow"
            />
          </p>
          {block.heading || editing ? (
            <EditableText
              as="h2"
              blockId={block.id}
              path="heading"
              value={block.heading}
              hideWhenEmpty={!editing}
              placeholder="Urgency heading"
              ariaLabel="Harvest urgency heading"
              className={`${boceH2} mt-3 !text-[color-mix(in_srgb,#ffffff_94%,var(--lp-accent))]`}
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
            />
          ) : null}
          <EditableText
            as="p"
            blockId={block.id}
            path="subheading"
            value={subline}
            placeholder={sublineDefault}
            ariaLabel="Harvest urgency subline"
            className="mt-4 max-w-2xl text-[14px] leading-relaxed text-[color-mix(in_srgb,#ffffff_75%,transparent)]"
          />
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
                <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--lp-accent)] text-[var(--lp-accent-ink)] shadow-[0_10px_22px_-8px_color-mix(in_srgb,var(--lp-accent)_55%,transparent)]">
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
                <p
                  className={`font-display text-2xl font-extrabold tabular-nums text-white sm:text-3xl ${bocePackCopy}`}
                >
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path={`items.${i}.value`}
                    value={it.value}
                    placeholder="00"
                    ariaLabel={`Metric ${i + 1} value`}
                  />
                  {it.suffix ? (
                    <EditableText
                      as="span"
                      blockId={block.id}
                      path={`items.${i}.suffix`}
                      value={it.suffix}
                      hideWhenEmpty
                      placeholder="+"
                      ariaLabel={`Metric ${i + 1} suffix`}
                      className="ml-0.5 text-base font-bold text-[var(--lp-accent)]"
                    />
                  ) : null}
                </p>
                <EditableText
                  as="p"
                  blockId={block.id}
                  path={`items.${i}.label`}
                  value={it.label}
                  placeholder="Label"
                  ariaLabel={`Metric ${i + 1} label`}
                  className={`min-w-0 px-1 text-[12px] font-bold leading-snug text-white/80 ${bocePackCopy} ${
                    locale === "en" ? "uppercase tracking-[0.14em]" : ""
                  }`}
                />
                <span
                  className="absolute right-3 top-3 flex h-1.5 w-1.5 rounded-full bg-[var(--lp-accent)] shadow-[0_0_0_4px_color-mix(in_srgb,var(--lp-accent)_28%,transparent)]"
                  aria-hidden
                />
              </motion.div>
            );
          })}
        </div>

        {editing ? (
          <div className="mt-6 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="items"
              item={{ value: "0", label: "Metric", suffix: "" }}
              label="Add metric"
            />
          </div>
        ) : null}

        <div className="mt-10 flex justify-center">
          <a href={href} className={`${boceCtaPrimary} max-w-md`}>
            <ShoppingBag className="h-4 w-4" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="ctaLabel"
              value={cta}
              placeholder={ctaDefault}
              ariaLabel="Harvest urgency CTA"
            />
            <Sparkles className="h-4 w-4 opacity-80" aria-hidden />
          </a>
        </div>
      </div>
    </BoceSectionShell>
  );
}
