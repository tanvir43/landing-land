"use client";

import { useLiveCampaignCountdown } from "@/lib/use-live-campaign-countdown";
import { motion, useReducedMotion } from "framer-motion";
import { Clock, Flame, Package, Truck } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { VsfSectionShell } from "./VsfSectionShell";
import { vsfBadgeLive, vsfChapter, vsfCtaPrimary, vsfEditorRemovePad, vsfEditorRemovePadCard, vsfH2 } from "./vsf-layout";
import {
  vsfCheckoutHref,
  vsfDefaultCountdownUnitLabels,
  vsfDefaultUrgencyTrustChips,
  vsfPadCountdownDigits,
  vsfResolveCampaignEnd,
  vsfRevealOnScroll,
  vsfResolveStringList,
  vsfSectionEyebrow,
} from "./vsf-utils";

type Block = Extract<LandingBlock, { type: "metrics" }>;

export function VsfOfferUrgency({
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
  const reveal = vsfRevealOnScroll(reduced, preview, previewViewport);
  const { hours, minutes, seconds } = useLiveCampaignCountdown(vsfResolveCampaignEnd);

  const items = block.items;
  const href = vsfCheckoutHref(checkoutAnchorId);
  const ctaDefault =
    locale === "bn" ? "অফার শেষ হওয়ার আগে অর্ডার করুন" : "Order before offer ends";
  const ctaLabel = block.ctaLabel?.trim() || ctaDefault;
  const countdownBadgeDefault = locale === "bn" ? "লাইভ কাউন্টডাউন" : "Live countdown";
  const stockLeftDefault = locale === "bn" ? "স্টক বাকি" : "Stock left";
  const footerTrustDefaults = vsfDefaultUrgencyTrustChips(locale);
  const countdownDefaults = vsfDefaultCountdownUnitLabels(locale);
  const combinedTrustDefaults = [...countdownDefaults, ...footerTrustDefaults];
  const combinedTrust = vsfResolveStringList(block.trustChips, combinedTrustDefaults, editing);
  const countdownUnits = combinedTrust.slice(0, 3);
  const trustChips = combinedTrust.slice(3);
  const trustIcons = [Truck, Package] as const;

  const remaining = items[1]
    ? Number(String(items[1].value).replace(/[^\d]/g, "")) || null
    : null;
  const total = items[2]
    ? Number(String(items[2].value).replace(/[^\d]/g, "")) || null
    : null;
  const showProgress =
    remaining != null &&
    total != null &&
    total > remaining &&
    remaining > 0;
  const consumedPct = showProgress
    ? Math.max(10, Math.min(94, Math.round(((total! - remaining!) / total!) * 100)))
    : 72;

  return (
    <VsfSectionShell tone="signal" breath id="lp-offer-urgency-anchor">
      <motion.div
        className="text-white"
        data-maslama-vc="offer-urgency"
        initial={reveal ? { opacity: 0, y: 16 } : false}
        whileInView={reveal ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once: true }}
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${vsfChapter} justify-center text-[#FACC15]`}>
            <Flame className="h-3.5 w-3.5" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={block.sectionEyebrow?.trim() || vsfSectionEyebrow(locale, "offer-urgency")}
              placeholder={vsfSectionEyebrow(locale, "offer-urgency")}
              ariaLabel="Offer urgency section eyebrow"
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
              ariaLabel="Offer urgency heading"
              className={`${vsfH2} mt-3`}
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.08 }}
            />
          ) : null}
          <span className={`${vsfBadgeLive} mt-4`}>
            <Clock className="h-3 w-3" aria-hidden />
            <EditableText
              as="span"
              blockId={block.id}
              path="subheading"
              value={block.subheading?.trim() || countdownBadgeDefault}
              placeholder={countdownBadgeDefault}
              ariaLabel="Countdown badge label"
            />
          </span>
        </div>

        <div className="mt-8 flex justify-center gap-3 tabular-nums font-display text-2xl font-black sm:text-3xl">
          {[
            { v: hours, unit: countdownUnits[0] },
            { v: minutes, unit: countdownUnits[1] },
            { v: seconds, unit: countdownUnits[2] },
          ].map(({ v, unit }, i) => (
            <div
              key={i}
              className="flex min-w-[4.5rem] flex-col items-center rounded-2xl bg-[#111827]/35 px-3 py-3 ring-1 ring-inset ring-white/25"
            >
              <span>{vsfPadCountdownDigits(v, locale)}</span>
              <span className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/85">
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`trustChips.${unit?.pathIndex ?? i}`}
                  value={unit?.value || countdownDefaults[i] || ""}
                  placeholder={countdownDefaults[i]}
                  ariaLabel={`Countdown unit ${i + 1}`}
                />
              </span>
            </div>
          ))}
        </div>

        {showProgress ? (
          <div className="mx-auto mt-10 max-w-lg">
            <div className="flex justify-between font-display text-[11px] font-extrabold uppercase tracking-[0.12em]">
              <span>
                <EditableText
                  as="span"
                  blockId={block.id}
                  path="sectionLabel"
                  value={block.sectionLabel?.trim() || stockLeftDefault}
                  placeholder={stockLeftDefault}
                  ariaLabel="Stock left label"
                />
              </span>
              <span>
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`items.${1}.value`}
                  value={items[1]?.value}
                  placeholder="00"
                  ariaLabel="Stock left value"
                />
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`items.${1}.suffix`}
                  value={items[1]?.suffix}
                  hideWhenEmpty
                  placeholder=""
                  ariaLabel="Stock left suffix"
                />
              </span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-[#111827]/40 ring-1 ring-inset ring-white/20">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FACC15] via-[#F97316] to-[#EF4444] transition-all duration-700"
                style={{ width: `${consumedPct}%` }}
              />
            </div>
          </div>
        ) : null}

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map((it, i) => (
            <li
              key={i}
              className={`relative rounded-2xl border border-white/20 bg-[#111827]/25 px-3 py-4 text-center backdrop-blur ${editing ? vsfEditorRemovePadCard : ""}`}
            >
              <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              <p className="font-display text-xl font-black tabular-nums sm:text-2xl">
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`items.${i}.value`}
                  value={it.value}
                  placeholder="00"
                  ariaLabel={`Urgency stat ${i + 1} value`}
                />
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`items.${i}.suffix`}
                  value={it.suffix}
                  hideWhenEmpty
                  placeholder="+"
                  ariaLabel={`Urgency stat ${i + 1} suffix`}
                  className="text-sm font-extrabold"
                />
              </p>
              <EditableText
                as="p"
                blockId={block.id}
                path={`items.${i}.label`}
                value={it.label}
                placeholder="Label"
                ariaLabel={`Urgency stat ${i + 1} label`}
                className="mt-1 font-display text-[10px] font-extrabold uppercase tracking-[0.12em] text-white/85"
              />
            </li>
          ))}
        </ul>

        <div className="mt-4 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ value: "00", label: "Label" }}
            label="Add stat"
          />
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-[12px] font-extrabold uppercase tracking-[0.1em] text-white/90">
          {trustChips.map(({ value, pathIndex }) => {
            const Icon = trustIcons[pathIndex % trustIcons.length] ?? Truck;
            return (
              <span key={pathIndex} className={`relative inline-flex items-center gap-1.5 ${editing ? vsfEditorRemovePad : ""}`}>
                <RemoveItemButton blockId={block.id} arrayPath="trustChips" index={pathIndex} />
                <Icon className="h-4 w-4" aria-hidden />
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`trustChips.${pathIndex}`}
                  value={value}
                  placeholder="Trust pill"
                  ariaLabel={`Urgency trust pill ${pathIndex + 1}`}
                />
              </span>
            );
          })}
        </div>
        {editing ? (
          <div className="mt-3 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="trustChips"
              item="Trust pill"
              label="Add trust pill"
            />
          </div>
        ) : null}

        <div className="mt-8 flex justify-center">
          <a href={href} className={vsfCtaPrimary}>
            <EditableText
              as="span"
              blockId={block.id}
              path="ctaLabel"
              value={ctaLabel}
              placeholder={ctaDefault}
              ariaLabel="Offer urgency CTA"
            />
          </a>
        </div>
      </motion.div>
    </VsfSectionShell>
  );
}
