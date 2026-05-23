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
import type { ComponentType, SVGProps } from "react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { tbsGutter, tbsMax } from "./tbs-layout";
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

/**
 * Calm trust topbar — outline chips on parchment (not BOCE's solid-green icon pills).
 */
export function TbsTrustTopbar({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  const items = block.items.filter((it) => it.name?.trim().length);
  const ribbon = block.heading?.trim();
  if (items.length === 0 && !ribbon) return null;

  return (
    <div className="relative w-full bg-[var(--lp-bg,#FEFCE8)]" data-maslama-vc="trust-topbar">
      {ribbon ? (
        <p className="border-b border-[color-mix(in_srgb,#166534_10%,#E7E5E4)] py-2 text-center font-[family-name:var(--lp-font-display)] text-[11px] font-semibold tracking-[0.12em] text-[#57534E] sm:text-[12px]">
          {ribbon}
        </p>
      ) : null}
      <div className={`${tbsMax} ${tbsGutter}`}>
        <div className="relative -mx-4 sm:mx-0">
          <ul
            className="flex items-stretch gap-3 overflow-x-auto px-4 py-3 sm:flex-wrap sm:justify-center sm:gap-x-5 sm:overflow-x-visible sm:px-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label={locale === "bn" ? "বিশ্বাস স্ট্রিপ" : "Trust strip"}
          >
            {items.map((item, i) => {
              const key = tbsTrustIconKey(item.name);
              const Icon = key ? ICON_BY_KEY[key] : ShieldCheck;
              return (
                <li
                  key={`${item.name}-${i}`}
                  className="flex shrink-0 items-center gap-2 rounded-full border border-[color-mix(in_srgb,#166534_18%,#E7E5E4)] bg-white/90 px-3 py-1.5 whitespace-nowrap text-[12px] font-medium text-[#44403C] shadow-[0_2px_8px_rgba(28,25,23,0.04)] sm:text-[12.5px]"
                >
                  <span
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#166534] bg-[#FEFCE8] text-[#166534]"
                    aria-hidden
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="leading-tight">{item.name}</span>
                </li>
              );
            })}
          </ul>
          <span
            className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[var(--lp-bg,#FEFCE8)] to-transparent sm:hidden"
            aria-hidden
          />
        </div>
      </div>
    </div>
  );
}
