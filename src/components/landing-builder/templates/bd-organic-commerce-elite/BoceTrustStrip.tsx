"use client";

import {
  Truck,
  Wallet,
  Sprout,
  Sparkles,
  Phone,
  MessageCircle,
  RefreshCcw,
  ShieldCheck,
  Leaf,
} from "lucide-react";
import type { ComponentType, CSSProperties, SVGProps } from "react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { boceGutter, boceMax } from "./boce-layout";
import { useSectionStretchHeight } from "@/components/landing-builder/edit/SectionStretchContext";
import { boceTrustIconKey } from "./boce-utils";

type Block = Extract<LandingBlock, { type: "logo-strip" }>;

const ICON_BY_KEY: Record<
  Exclude<ReturnType<typeof boceTrustIconKey>, null>,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  cod: Wallet,
  delivery: Truck,
  organic: Sprout,
  harvest: Sparkles,
  hotline: Phone,
  support: MessageCircle,
  return: RefreshCcw,
  secure: ShieldCheck,
};

/**
 * Premium Top Trust Strip — the visual ribbon below the announcement bar.
 *
 * Mobile: horizontal scrolling chip row with peek-affordance so the user
 * understands more trust chips exist (BD F-commerce app pattern).
 * Desktop: centered flex-wrap row with subtle dividers.
 *
 * Built on the existing `logo-strip` block (no schema change). Each item
 * label resolves to a semantic icon via `boceTrustIconKey`; missing keys
 * fall back to a leaf icon so the strip never looks broken.
 *
 * The strip is intentionally NOT inside `BoceSectionShell` — it's a
 * chrome element (sits flush above the hero), not a content section.
 */
export function BoceTrustStrip({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  const stretchH = useSectionStretchHeight() ?? block.blockLayout?.minHeight;
  const items = block.items.filter((it) => it.name?.trim().length);
  const ribbon = block.heading?.trim();
  const editing = Boolean(useEditController());
  if (items.length === 0 && !ribbon && !editing) return null;

  const rootStyle: CSSProperties | undefined = stretchH
    ? { minHeight: `${stretchH}px`, height: `${stretchH}px` }
    : undefined;

  return (
    <div
      className="lp-stretch-section relative isolate flex h-full min-h-full w-full flex-1 flex-col"
      style={rootStyle}
      data-maslama-vc="trust-strip"
    >
      {ribbon || editing ? (
        <div className="flex items-center justify-center gap-2 bg-[var(--lp-topbar,#14532D)] px-4 py-2 text-center text-[var(--lp-topbar-ink,#fff)]">
          <span
            className="inline-flex h-2 w-2 shrink-0 rounded-sm bg-[var(--lp-accent)]"
            aria-hidden
          />
          <EditableText
            as="p"
            blockId={block.id}
            path="heading"
            value={ribbon}
            hideWhenEmpty={!editing}
            placeholder={locale === "bn" ? "অ্যানাউন্সমেন্ট" : "Announcement"}
            ariaLabel="Trust strip ribbon"
            className="font-display text-[11px] font-extrabold uppercase tracking-[0.14em] sm:text-[12px]"
          />
          <span
            className="inline-flex h-2 w-2 shrink-0 rounded-sm bg-[var(--lp-accent)]"
            aria-hidden
          />
        </div>
      ) : null}
      {items.length > 0 || editing ? (
    <div
      className="relative w-full border-y border-[color-mix(in_srgb,var(--lp-primary)_22%,var(--lp-border))] bg-[color-mix(in_srgb,var(--lp-primary)_6%,var(--lp-surface))]"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,color-mix(in_srgb,var(--lp-primary)_8%,transparent),transparent_28%,transparent_72%,color-mix(in_srgb,var(--lp-accent)_10%,transparent))]"
        aria-hidden
      />

      <div className={`${boceMax} ${boceGutter}`}>
        <div className="relative -mx-4 sm:mx-0">
          <ul
            className="flex items-stretch gap-2 overflow-x-auto px-4 py-2.5 sm:flex-wrap sm:justify-center sm:gap-x-5 sm:gap-y-2 sm:overflow-x-visible sm:px-0 sm:py-2.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label={locale === "bn" ? "ট্রাস্ট স্ট্রিপ" : "Trust strip"}
          >
            {block.items.map((item, i) => {
              if (!item.name?.trim() && !editing) return null;
              const key = boceTrustIconKey(item.name);
              const Icon = key ? ICON_BY_KEY[key] : Leaf;
              const visibleItems = block.items.filter((it) => it.name?.trim() || editing);
              const last = i === visibleItems.length - 1;
              return (
                <li
                  key={`${item.name}-${i}`}
                  className="relative flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--lp-primary)_18%,var(--lp-border))] bg-[var(--lp-surface)]/90 px-3 py-1.5 text-[12px] font-bold tracking-tight text-[var(--lp-text)] shadow-[0_2px_8px_rgba(15,23,42,0.04)] sm:text-[12.5px]"
                >
                  <RemoveItemButton
                    blockId={block.id}
                    arrayPath="items"
                    index={i}
                    variant="chip"
                  />
                  <span
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--lp-primary)] text-[var(--lp-primary-ink)] shadow-[0_4px_10px_-4px_color-mix(in_srgb,var(--lp-primary)_55%,transparent)]"
                    aria-hidden
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path={`items.${i}.name`}
                    value={item.name}
                    placeholder="Trust label"
                    ariaLabel={`Trust item ${i + 1}`}
                    className="leading-tight"
                    removable={false}
                  />
                  {!last ? (
                    <span
                      className="ml-2 hidden h-3 w-px shrink-0 bg-[color-mix(in_srgb,var(--lp-primary)_30%,transparent)] sm:inline-block"
                      aria-hidden
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
          {editing ? (
            <div className="mt-3 flex justify-center px-4 sm:px-0">
              <AddItemButton
                blockId={block.id}
                arrayPath="items"
                item={{ name: "Trust badge" }}
                label="Add trust item"
              />
            </div>
          ) : null}
          {/* Mobile peek affordance — right fade telegraphs "scroll for more" */}
          <span
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[color-mix(in_srgb,var(--lp-primary)_8%,var(--lp-surface))] to-transparent sm:hidden"
            aria-hidden
          />
        </div>
      </div>
    </div>
      ) : null}
      {stretchH ? <div className="min-h-0 flex-1" aria-hidden /> : null}
    </div>
  );
}
