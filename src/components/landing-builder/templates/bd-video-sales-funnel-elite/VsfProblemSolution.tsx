"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, X, Check } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { VsfSectionShell } from "./VsfSectionShell";
import { vsfChapter, vsfEditorRemovePad, vsfH2, vsfLead } from "./vsf-layout";
import {
  vsfDefaultProblemFlowSteps,
  vsfLeadingVar,
  vsfResolveStringList,
  vsfRevealOnScroll,
  vsfSectionEyebrow,
} from "./vsf-utils";

type PainBlock = Extract<LandingBlock, { type: "image-text"; body: string }>;
type SolutionBlock = Extract<LandingBlock, { type: "image-text"; body: string }>;

function PainPanel({
  block,
  locale,
}: {
  block: PainBlock;
  locale: LandingThemeLocale;
}) {
  const leading = vsfLeadingVar(locale);
  const editing = Boolean(useEditController());
  const painLabelDefault = locale === "bn" ? "আগে — সমস্যা" : "Before — the pain";
  const imageFirst = block.side !== "right";
  const visual = (
    <EditableMediaSlot
      blockId={block.id}
      slot="vsf.problem.before"
      label="Before image"
      src={block.imageUrl?.trim() || null}
      alt=""
      loading="lazy"
      className="w-full"
      objectFit={block.imageObjectFit}
      objectPosition={block.imageObjectPosition}
      urlPath="imageUrl"
      imageIdPath="imageTenantImageId"
      fitPath="imageObjectFit"
      positionPath="imageObjectPosition"
      currentImageId={block.imageTenantImageId}
    />
  );
  const text = (
    <div>
      <EditableText
        as="p"
        blockId={block.id}
        path="imageCaption"
        value={block.imageCaption?.trim() || painLabelDefault}
        placeholder={painLabelDefault}
        ariaLabel="Pain panel label"
        className="font-display text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#EF4444]"
      />
      {block.heading?.trim() || editing ? (
        <EditableText
          as="h3"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty={!editing}
          placeholder="Pain heading"
          ariaLabel="Pain heading"
          className="mt-3 font-display text-xl font-extrabold text-white sm:text-2xl"
          style={{ lineHeight: locale === "bn" ? 1.2 : 1.1 }}
        />
      ) : null}
      {block.body?.trim() || editing ? (
        <EditableText
          as="p"
          blockId={block.id}
          path="body"
          value={block.body}
          hideWhenEmpty={!editing}
          multiline
          placeholder="Pain body"
          ariaLabel="Pain body"
          className={`${vsfLead} mt-4 text-white/78`}
          style={{ lineHeight: leading }}
        />
      ) : null}
    </div>
  );
  return (
    <div className="grid min-w-0 grid-cols-1 items-center gap-8 lg:grid-cols-2">
      <div className={imageFirst ? "order-1" : "order-2"}>{visual}</div>
      <div className={imageFirst ? "order-2" : "order-1"}>{text}</div>
    </div>
  );
}

function SolutionPanel({
  block,
  locale,
  checkoutAnchorId,
}: {
  block: SolutionBlock;
  locale: LandingThemeLocale;
  checkoutAnchorId: string | null;
}) {
  const leading = vsfLeadingVar(locale);
  const editing = Boolean(useEditController());
  const solutionLabelDefault = locale === "bn" ? "এখন — সমাধান" : "Now — the fix";
  const solutionCtaDefault = locale === "bn" ? "এখনই অর্ডার করুন" : "Order now";
  const href = checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#lp-checkout";
  const visual = (
    <EditableMediaSlot
      blockId={block.id}
      slot="vsf.problem.after"
      label="After image"
      src={block.imageUrl?.trim() || null}
      alt=""
      loading="lazy"
      className="w-full"
      objectFit={block.imageObjectFit}
      objectPosition={block.imageObjectPosition}
      urlPath="imageUrl"
      imageIdPath="imageTenantImageId"
      fitPath="imageObjectFit"
      positionPath="imageObjectPosition"
      currentImageId={block.imageTenantImageId}
    />
  );
  return (
    <div className="relative mt-12 rounded-[28px] border border-[#38BDF8]/30 bg-[#F8FAFC] p-6 shadow-[0_28px_56px_-28px_rgba(56,189,248,0.35)] sm:p-8">
      <div className="grid min-w-0 grid-cols-1 items-center gap-8 lg:grid-cols-2">
        <div className="order-2 lg:order-1">{visual}</div>
        <div className="order-1 lg:order-2">
          <EditableText
            as="p"
            blockId={block.id}
            path="imageCaption"
            value={block.imageCaption?.trim() || solutionLabelDefault}
            placeholder={solutionLabelDefault}
            ariaLabel="Solution panel label"
            className="font-display text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#F97316]"
          />
          {block.heading?.trim() || editing ? (
            <EditableText
              as="h3"
              blockId={block.id}
              path="heading"
              value={block.heading}
              hideWhenEmpty={!editing}
              placeholder="Solution heading"
              ariaLabel="Solution heading"
              className="mt-3 font-display text-xl font-extrabold text-[#111827] sm:text-2xl"
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.1 }}
            />
          ) : null}
          {block.body?.trim() || editing ? (
            <EditableText
              as="p"
              blockId={block.id}
              path="body"
              value={block.body}
              hideWhenEmpty={!editing}
              multiline
              placeholder="Solution body"
              ariaLabel="Solution body"
              className="mt-4 max-w-prose text-[#1E293B]/88"
              style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
            />
          ) : null}
          <a
            href={href}
            className="mt-6 inline-flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-[0.1em] text-[#F97316] hover:text-[#EF4444]"
          >
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionLabel"
              value={block.sectionLabel?.trim() || solutionCtaDefault}
              placeholder={solutionCtaDefault}
              ariaLabel="Solution panel CTA"
            />
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </div>
    </div>
  );
}

/** Combined problem → solution flow (two image-text blocks). */
export function VsfProblemSolution({
  painBlock,
  solutionBlock,
  locale,
  checkoutAnchorId,
  preview,
  previewViewport,
}: {
  painBlock: PainBlock | null;
  solutionBlock: SolutionBlock | null;
  locale: LandingThemeLocale;
  checkoutAnchorId: string | null;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const editing = Boolean(useEditController());
  const reveal = vsfRevealOnScroll(reduced, preview, previewViewport);
  const sectionEyebrowDefault = vsfSectionEyebrow(locale, "problem-solution");
  const sectionHeadingDefault =
    locale === "bn"
      ? "ভিডিওতে যা দেখলেন — এখানেও সেটাই, আরও স্পষ্টভাবে"
      : "What you saw in the ad — clearer on this page";
  const flowDefaults = vsfDefaultProblemFlowSteps(locale);
  const flowSteps = painBlock
    ? vsfResolveStringList(painBlock.steps, flowDefaults, editing)
    : [];
  if (!painBlock && !solutionBlock) return null;
  const sectionBlockId = painBlock?.id ?? solutionBlock!.id;

  return (
    <VsfSectionShell tone="reactor" breath id="lp-problem-solution-anchor">
      <motion.div
        data-maslama-vc="problem-solution"
        initial={reveal ? { opacity: 0, y: 20 } : false}
        whileInView={reveal ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once: true, margin: "-8%" }}
        transition={{ duration: 0.45 }}
      >
        <EditableText
          as="p"
          blockId={sectionBlockId}
          path="sectionEyebrow"
          value={painBlock?.sectionEyebrow?.trim() || sectionEyebrowDefault}
          placeholder={sectionEyebrowDefault}
          ariaLabel="Problem solution section eyebrow"
          className={`${vsfChapter} text-[#38BDF8]`}
        />
        <EditableText
          as="h2"
          blockId={sectionBlockId}
          path="sectionLabel"
          value={painBlock?.sectionLabel?.trim() || sectionHeadingDefault}
          placeholder={sectionHeadingDefault}
          ariaLabel="Problem solution section heading"
          className={`${vsfH2} mt-3 max-w-2xl text-white`}
          style={{ lineHeight: locale === "bn" ? 1.2 : 1.08 }}
        />
        {painBlock ? (
          <div className="mt-10">
            <PainPanel block={painBlock} locale={locale} />
          </div>
        ) : null}
        {solutionBlock ? (
          <SolutionPanel
            block={solutionBlock}
            locale={locale}
            checkoutAnchorId={checkoutAnchorId}
          />
        ) : null}
        <ul className="mt-10 grid gap-3 sm:grid-cols-3">
          {flowSteps.map(({ value, pathIndex }, i) => (
            <li
              key={pathIndex}
              className={`relative flex items-center gap-2 rounded-xl border border-white/10 bg-white/6 px-4 py-3 font-display text-[12px] font-extrabold uppercase tracking-[0.1em] text-white/90 ${editing ? vsfEditorRemovePad : ""}`}
            >
              {painBlock ? (
                <RemoveItemButton blockId={painBlock.id} arrayPath="steps" index={pathIndex} />
              ) : null}
              {i === 0 ? (
                <X className="h-4 w-4 text-[#EF4444]" aria-hidden />
              ) : (
                <Check className="h-4 w-4 text-[#FACC15]" aria-hidden />
              )}
              {painBlock ? (
                <EditableText
                  as="span"
                  blockId={painBlock.id}
                  path={`steps.${pathIndex}`}
                  value={value}
                  placeholder="Flow step"
                  ariaLabel={`Problem flow step ${pathIndex + 1}`}
                />
              ) : (
                value
              )}
            </li>
          ))}
        </ul>
        {editing && painBlock ? (
          <div className="mt-3 flex justify-center">
            <AddItemButton
              blockId={painBlock.id}
              arrayPath="steps"
              item="Flow step"
              label="Add flow step"
            />
          </div>
        ) : null}
      </motion.div>
    </VsfSectionShell>
  );
}
