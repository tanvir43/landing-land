"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Sparkles,
  Heart,
  Star,
  ThumbsUp,
  Award,
  Wallet,
  Truck,
  Crown,
  Eye,
} from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { FspSectionShell } from "./FspSectionShell";
import { fspChapter, fspH2 } from "./fsp-layout";
import { fspLeadingVar, fspAnimateEntrance, fspSectionEyebrow } from "./fsp-utils";

type Block = Extract<LandingBlock, { type: "feature-grid" }>;

/**
 * FSP Why Buyers Are Purchasing — emotional trigger wall, NOT a generic
 * feature grid. Each item lands as an offset trigger card with:
 *  - large numeric badge (01 · 02 · 03…) — gives the page rhythm
 *  - bold trigger headline (the emotional hook)
 *  - short supporting line
 *  - left-edge accent bar that cycles red → orange → yellow → orange
 *
 * Composition is intentionally ASYMMETRIC — every second card offsets
 * vertically on desktop so the wall feels DYNAMIC rather than gridded.
 *
 * Tone: ember (dark) — gives the section weight after the calm canvas
 * surface of the product rail, signaling "stop and read this".
 */
export function FspWhyBuying({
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
  const animate = fspAnimateEntrance(preview, reduced, previewViewport);
  const editing = Boolean(useEditController());
  const items = block.items;
  if (items.length === 0 && !editing) return null;
  const leading = fspLeadingVar(locale);

  const accentCycle = ["#EF4444", "#F97316", "#FACC15", "#F97316"];
  const iconCycle = [Sparkles, Heart, Star, ThumbsUp, Award, Crown, Wallet, Truck];

  return (
    <FspSectionShell tone="ember" breath id="lp-why-buying-anchor">
      <div data-maslama-vc="why-buying">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${fspChapter} justify-center text-[#FACC15]`}>
            <Eye className="h-3.5 w-3.5" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={block.sectionEyebrow?.trim() || fspSectionEyebrow(locale, "why-buying")}
              placeholder={fspSectionEyebrow(locale, "why-buying")}
              ariaLabel="Why buying section eyebrow"
            />
          </p>
          {block.heading || editing ? (
            <EditableText
              as="h2"
              blockId={block.id}
              path="heading"
              value={block.heading}
              hideWhenEmpty={!editing}
              placeholder="Section heading"
              ariaLabel="Why buying heading"
              className={`${fspH2} mt-3 text-white`}
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.08 }}
            />
          ) : null}
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {items.map((it, i) => {
            const accent = accentCycle[i % accentCycle.length]!;
            const Icon = iconCycle[i % iconCycle.length]!;
            const offset = i % 2 === 1 ? "lg:mt-8" : "";
            return (
              <motion.li
                key={i}
                className={`relative ${offset}`}
                initial={animate ? { opacity: 0, y: 20 } : false}
                whileInView={animate ? { opacity: 1, y: 0 } : undefined}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.55, ease: "easeOut", delay: i * 0.07 }}
              >
                <div className="relative h-full overflow-hidden rounded-[22px] border border-white/10 bg-white/6 px-5 py-6 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.55)] backdrop-blur sm:px-6 sm:py-7">
                  <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
                  {/* Left accent bar */}
                  <span
                    className="absolute inset-y-3 left-0 w-1 rounded-r-md"
                    style={{ backgroundColor: accent }}
                    aria-hidden
                  />

                  <div className="flex items-start gap-4">
                    {/* Number badge */}
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-[1.05rem] font-black tabular-nums text-[#0F172A] shadow-[0_10px_22px_-6px_rgba(0,0,0,0.45)]"
                      style={{ backgroundColor: accent }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <EditableText
                          as="h3"
                          blockId={block.id}
                          path={`items.${i}.title`}
                          value={it.title}
                          placeholder="Trigger headline"
                          ariaLabel={`Why buying ${i + 1} title`}
                          className="font-display text-[16.5px] font-extrabold leading-snug tracking-tight text-white sm:text-[17.5px]"
                        />
                        <Icon
                          className="h-5 w-5 shrink-0 text-white/55"
                          aria-hidden
                          style={{ color: accent }}
                        />
                      </div>
                      <EditableText
                        as="p"
                        blockId={block.id}
                        path={`items.${i}.body`}
                        value={it.body}
                        multiline
                        placeholder="Supporting line"
                        ariaLabel={`Why buying ${i + 1} body`}
                        className="mt-2 text-[14px] text-white/75 sm:text-[14.5px]"
                        style={{ lineHeight: leading }}
                      />
                    </div>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ul>
        {editing ? (
          <div className="mt-6 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="items"
              item={{ title: "New trigger", body: "Details" }}
              label="Add trigger"
            />
          </div>
        ) : null}
      </div>
    </FspSectionShell>
  );
}
