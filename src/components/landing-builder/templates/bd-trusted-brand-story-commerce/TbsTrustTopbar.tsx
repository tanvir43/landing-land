"use client";

import {
  Truck,
  Wallet,
  Heart,
  Phone,
  MessageCircle,
  ShieldCheck,
  HandHeart,
} from "lucide-react";
import type { ComponentType, CSSProperties, SVGProps } from "react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { tbsGutter, tbsMax } from "./tbs-layout";
import { useSectionStretchHeight } from "@/components/landing-builder/edit/SectionStretchContext";
import { tbsTrustIconKey } from "./tbs-utils";

type Block = Extract<LandingBlock, { type: "logo-strip" }>;

const ICON_BY_KEY: Record<
  Exclude<ReturnType<typeof tbsTrustIconKey>, null>,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  cod: Wallet,
  delivery: Truck,
  satisfaction: Heart,
  hotline: Phone,
  support: MessageCircle,
  quality: ShieldCheck,
  handmade: HandHeart,
};

export function TbsTrustTopbar({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  const stretchH = useSectionStretchHeight() ?? block.blockLayout?.minHeight;
  const ribbon = block.heading?.trim();
  const editing = Boolean(useEditController());
  const items = block.items.filter((it) => it.name?.trim() || editing);
  if (items.length === 0 && !ribbon && !editing) return null;

  const rootStyle: CSSProperties | undefined = stretchH
    ? { minHeight: `${stretchH}px`, height: `${stretchH}px` }
    : undefined;

  return (
    <div
      className="lp-stretch-section relative flex h-full min-h-full w-full flex-1 flex-col bg-[var(--lp-bg,#FEFCE8)]"
      style={rootStyle}
      data-maslama-vc="trust-topbar"
    >
      {ribbon || editing ? (
        <div className="border-b border-[color-mix(in_srgb,#166534_10%,#E7E5E4)] py-2 text-center">
          <EditableText
            as="p"
            blockId={block.id}
            path="heading"
            value={ribbon}
            hideWhenEmpty={!editing}
            placeholder={locale === "bn" ? "অ্যানাউন্সমেন্ট" : "Announcement"}
            ariaLabel="Trust topbar ribbon"
            className="font-[family-name:var(--lp-font-display)] text-[11px] font-semibold tracking-[0.12em] text-[#57534E] sm:text-[12px]"
          />
        </div>
      ) : null}
      {items.length > 0 || editing ? (
        <div className={`${tbsMax} ${tbsGutter}`}>
          <div className="relative -mx-4 sm:mx-0">
            <ul
              className="flex items-stretch gap-3 overflow-x-auto px-4 py-3 sm:flex-wrap sm:justify-center sm:gap-x-5 sm:overflow-x-visible sm:px-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              aria-label={locale === "bn" ? "বিশ্বাস স্ট্রিপ" : "Trust strip"}
            >
              {block.items.map((item, i) => {
                if (!item.name?.trim() && !editing) return null;
                const key = tbsTrustIconKey(item.name);
                const Icon = key ? ICON_BY_KEY[key] : ShieldCheck;
                return (
                  <li
                    key={`${item.name}-${i}`}
                    className="relative flex shrink-0 items-center gap-2 rounded-full border border-[color-mix(in_srgb,#166534_18%,#E7E5E4)] bg-white/90 px-3 py-1.5 whitespace-nowrap text-[12px] font-medium text-[#44403C] shadow-[0_2px_8px_rgba(28,25,23,0.04)] sm:text-[12.5px]"
                  >
                    <RemoveItemButton
                      blockId={block.id}
                      arrayPath="items"
                      index={i}
                      variant="chip"
                    />
                    <span
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#166534] bg-[#FEFCE8] text-[#166534]"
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
                  </li>
                );
              })}
            </ul>
            {editing ? (
              <div className="mt-3 flex justify-center px-4 sm:px-0">
                <AddItemButton
                  blockId={block.id}
                  arrayPath="items"
                  item={{ name: "Trust label" }}
                  label="Add trust item"
                />
              </div>
            ) : null}
            <span
              className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[var(--lp-bg,#FEFCE8)] to-transparent sm:hidden"
              aria-hidden
            />
          </div>
        </div>
      ) : null}
      {stretchH ? <div className="min-h-0 flex-1" aria-hidden /> : null}
    </div>
  );
}
