"use client";

import { motion, useReducedMotion } from "framer-motion";
import { HandHeart, ArrowUpRight, ShieldCheck } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { TbsSectionShell } from "./TbsSectionShell";
import { tbsChapter, tbsH2, tbsH3, tbsLeafCard, tbsPackCopy } from "./tbs-layout";
import {
  tbsAnimateEntrance,
  tbsDefaultBenefitHighlights,
  tbsLeadingVar,
  tbsResolveHighlights,
  tbsSectionEyebrow,
} from "./tbs-utils";

type Block = Extract<LandingBlock, { type: "feature-grid" }>;

/**
 * Appetite Benefits — NOT a generic 4-up icon grid.
 *
 * Composition:
 *  - The first benefit (the "core promise") gets a wide hero card that
 *    spans full width and uses the leaf surface with a soft warm bloom.
 *  - Remaining benefits use @container breakpoints (not viewport `lg:`)
 *    so mobile and narrow preview frames stay single-column.
 *  - The whole section sits on the white surface to break the rhythm
 *    between the cream freshness band above and the rail below.
 *
 * Imagery is intentional: no flat decorative icons — every card uses
 * typographic emphasis and color-mix surfaces to telegraph appetite
 * + trust. Visual hierarchy is what separates this from generic SaaS
 * feature grids.
 */
export function TbsWhyTrust({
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
  const editing = Boolean(useEditController());
  const animate = tbsAnimateEntrance(preview, reduced, previewViewport);
  const leading = tbsLeadingVar(locale);
  const items = block.items;
  if (items.length === 0) return null;

  const [hero, ...rest] = items;
  const heroPromiseDefault = locale === "bn" ? "মূল বিশ্বাস" : "Core trust";
  const highlightDefaults = tbsDefaultBenefitHighlights(locale);
  const highlights = tbsResolveHighlights(block.highlights, highlightDefaults, editing);

  return (
    <TbsSectionShell tone="linen" breath>
      <div className="@container min-w-0" data-maslama-vc="why-trust">
        <div className="flex flex-col items-start gap-4">
          <p className={tbsChapter}>
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={
                block.sectionEyebrow?.trim() || tbsSectionEyebrow(locale, "why-trust")
              }
              placeholder={tbsSectionEyebrow(locale, "why-trust")}
              ariaLabel="Why trust section eyebrow"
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
              ariaLabel="Why trust heading"
              className={tbsH2}
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
            />
          ) : null}
        </div>

        {/* Hero benefit card — full-width, leaf-tinted, with bloom */}
        {hero ? (
          <motion.article
            className={`${tbsLeafCard} relative mt-10 overflow-hidden p-6 sm:p-8 lg:p-10`}
            initial={animate ? { opacity: 0, y: 18 } : false}
            whileInView={animate ? { opacity: 1, y: 0 } : undefined}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <RemoveItemButton blockId={block.id} arrayPath="items" index={0} />
            {/* Warm bloom + leaf wash atmosphere */}
            <span
              className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--lp-accent)_36%,transparent),transparent_70%)]"
              aria-hidden
            />
            <span
              className="pointer-events-none absolute -left-16 -bottom-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--lp-primary)_30%,transparent),transparent_70%)]"
              aria-hidden
            />

            <div className="relative grid items-center gap-6 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--lp-accent)] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[var(--lp-accent-ink)] shadow-[0_8px_18px_-6px_color-mix(in_srgb,var(--lp-accent)_55%,transparent)]">
                  <HandHeart className="h-3 w-3" aria-hidden />
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path="badgeLabel"
                    value={block.badgeLabel?.trim() || heroPromiseDefault}
                    placeholder={heroPromiseDefault}
                    ariaLabel="Core trust badge"
                  />
                </span>
                <EditableText
                  as="h3"
                  blockId={block.id}
                  path="items.0.title"
                  value={hero.title}
                  placeholder="Core trust title"
                  ariaLabel="Core trust title"
                  className="mt-4 font-display text-[1.6rem] font-extrabold leading-[1.15] tracking-tight text-[var(--lp-text)] sm:text-[1.85rem] md:text-[2.05rem]"
                  style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
                />
                <EditableText
                  as="p"
                  blockId={block.id}
                  path="items.0.body"
                  value={hero.body}
                  multiline
                  placeholder="Core trust description"
                  ariaLabel="Core trust description"
                  className="mt-4 max-w-prose whitespace-pre-wrap text-[var(--lp-text)]"
                  style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
                />
              </div>

              {/* Trust "scoreboard" — visual punchline on the right rail */}
              <div className="md:col-span-5">
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {highlights.map((tile) => (
                    <div
                      key={tile.pathIndex}
                      className="relative flex flex-col items-center justify-center rounded-2xl border border-[color-mix(in_srgb,#166534_18%,#E7E5E4)] bg-white px-3 py-4 text-center shadow-[0_2px_8px_rgba(28,25,23,0.04)]"
                    >
                      <RemoveItemButton
                        blockId={block.id}
                        arrayPath="highlights"
                        index={tile.pathIndex}
                      />
                      <p className="font-display text-xl font-bold tabular-nums text-[#166534] sm:text-2xl">
                        <EditableText
                          as="span"
                          blockId={block.id}
                          path={`highlights.${tile.pathIndex}.value`}
                          value={tile.value}
                          placeholder="98%"
                          ariaLabel={`Highlight ${tile.pathIndex + 1} value`}
                        />
                      </p>
                      <EditableText
                        as="p"
                        blockId={block.id}
                        path={`highlights.${tile.pathIndex}.label`}
                        value={tile.label}
                        placeholder="Label"
                        ariaLabel={`Highlight ${tile.pathIndex + 1} label`}
                        className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--lp-muted)]"
                      />
                    </div>
                  ))}
                </div>
                {editing ? (
                  <div className="mt-3 flex justify-center">
                    <AddItemButton
                      blockId={block.id}
                      arrayPath="highlights"
                      item={{ value: "98%", label: "Label" }}
                      label="Add highlight"
                    />
                  </div>
                ) : null}
              </div>
            </div>
          </motion.article>
        ) : null}

        {/* Supporting benefits — numbered cards on white surface */}
        {rest.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 @lg:grid-cols-2 @5xl:grid-cols-3 @5xl:gap-6">
            {rest.map((item, i) => {
              const number = String(i + 2).padStart(2, "0");
              const itemIndex = i + 1;
              return (
                <motion.article
                  key={itemIndex}
                  className="group relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-3xl border border-[color-mix(in_srgb,var(--lp-primary)_14%,var(--lp-border))] bg-[var(--lp-surface)] p-6 shadow-[0_2px_6px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--lp-primary)_26%,var(--lp-border))] hover:shadow-[0_18px_36px_-18px_color-mix(in_srgb,var(--lp-primary)_30%,transparent)]"
                  initial={animate ? { opacity: 0, y: 18 } : false}
                  whileInView={animate ? { opacity: 1, y: 0 } : undefined}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.5, ease: "easeOut", delay: i * 0.05 }}
                >
                  <RemoveItemButton blockId={block.id} arrayPath="items" index={itemIndex} />
                  <span
                    className="pointer-events-none absolute right-0 top-0 h-20 w-20 bg-[radial-gradient(circle_at_top_right,color-mix(in_srgb,var(--lp-primary)_18%,transparent),transparent_70%)] transition group-hover:bg-[radial-gradient(circle_at_top_right,color-mix(in_srgb,var(--lp-accent)_22%,transparent),transparent_70%)]"
                    aria-hidden
                  />
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[color-mix(in_srgb,var(--lp-primary)_10%,var(--lp-surface-alt))] font-display text-[13px] font-extrabold tabular-nums text-[var(--lp-primary)] ring-1 ring-inset ring-[color-mix(in_srgb,var(--lp-primary)_22%,transparent)]">
                      {number}
                    </div>
                    <div className="min-w-0 flex-1">
                      <EditableText
                        as="h3"
                        blockId={block.id}
                        path={`items.${itemIndex}.title`}
                        value={item.title}
                        placeholder="Benefit title"
                        ariaLabel={`Benefit ${itemIndex + 1} title`}
                        className={`${tbsH3} mt-1 text-left ${tbsPackCopy}`}
                      />
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[var(--lp-accent)] opacity-0 transition group-hover:opacity-100"
                      aria-hidden
                    />
                  </div>

                  <EditableText
                    as="p"
                    blockId={block.id}
                    path={`items.${itemIndex}.body`}
                    value={item.body}
                    multiline
                    placeholder="Benefit description"
                    ariaLabel={`Benefit ${itemIndex + 1} description`}
                    className={`mt-4 w-full min-w-0 text-left whitespace-pre-wrap text-[var(--lp-muted)] ${tbsPackCopy}`}
                    style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
                  />
                </motion.article>
              );
            })}
          </div>
        ) : null}

        <div className="mt-6 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ title: "New benefit", body: "Description" }}
            label="Add benefit"
          />
        </div>
      </div>
    </TbsSectionShell>
  );
}
