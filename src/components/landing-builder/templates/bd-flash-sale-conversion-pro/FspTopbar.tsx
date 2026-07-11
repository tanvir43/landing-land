"use client";

import { useLiveCampaignCountdown } from "@/lib/use-live-campaign-countdown";
import { Flame, PhoneCall, Truck, Timer, Zap } from "lucide-react";
import type { CSSProperties } from "react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { LandingSettings } from "@/components/landing/types";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import {
  fspDiagonalStripeThin,
  fspGutter,
  fspMaxWide,
} from "./fsp-layout";
import { useSectionStretchHeight } from "@/components/landing-builder/edit/SectionStretchContext";
import { fspPadCountdownDigits, fspResolveCampaignEnd } from "./fsp-utils";

type Block = Extract<LandingBlock, { type: "logo-strip" }>;

/**
 * Flash Sale Topbar — the first thing the visitor sees.
 *
 * Composition (mobile-first):
 *  - Ignite-red strip on top with marquee-style "FLASH SALE LIVE"
 *  - Three pill row: Countdown · Delivery / Trust · Hotline / WhatsApp
 *  - Thin diagonal accent stripe seals the bottom — signals "campaign UI"
 *
 * The topbar is **bleed full width**, no container padding clamp, so it
 * dominates the viewport on Facebook-ad continuation.
 *
 * Countdown uses `fspResolveCampaignEnd` so a session-stable end time
 * survives navigation; otherwise the timer would reset on every block
 * re-render and look fake.
 */
export function FspTopbar({
  block,
  settings,
  locale,
}: {
  block: Block;
  settings: LandingSettings;
  locale: LandingThemeLocale;
}) {
  const { hours, minutes, seconds } = useLiveCampaignCountdown(fspResolveCampaignEnd);
  const editing = Boolean(useEditController());

  const labelHr = locale === "bn" ? "ঘণ্টা" : "Hr";
  const labelMin = locale === "bn" ? "মিনিট" : "Min";
  const labelSec = locale === "bn" ? "সেকেন্ড" : "Sec";

  /* Marquee headline — falls back to a default if the block heading is empty. */
  const marqueeDefault =
    locale === "bn"
      ? "ফ্ল্যাশ সেল লাইভ · মেগা ডিসকাউন্ট · ফ্রি ডেলিভারি · সীমিত স্টক"
      : "FLASH SALE LIVE · MEGA DISCOUNT · FREE DELIVERY · LIMITED STOCK";

  /* Trust micro-pills — drawn from logo-strip items so tenants can edit. */
  const items = block.items;

  /* Item ids we will render with semantic icons — falls back to Zap. */
  const PILL_ICON_MAP: Array<{ regex: RegExp; Icon: typeof Truck }> = [
    { regex: /(deliver|ডেলিভারি|কুরিয়ার|express)/i, Icon: Truck },
    { regex: /(cod|cash|ক্যাশ)/i, Icon: Truck },
    { regex: /(hotline|call|হটলাইন|কল|phone)/i, Icon: PhoneCall },
    { regex: /(whatsapp|chat|মেসেজ|সাপোর্ট)/i, Icon: PhoneCall },
    { regex: /(stock|বাকি|limited|সীমিত)/i, Icon: Flame },
  ];
  const pickIcon = (label: string): typeof Truck => {
    for (const { regex, Icon } of PILL_ICON_MAP) if (regex.test(label)) return Icon;
    return Zap;
  };

  /* Hotline pill always shows from settings — anchors the right edge. */
  const telHref = `tel:${settings.phoneNumber.replace(/\s/g, "")}`;
  const hotlineLabel = locale === "bn" ? "হটলাইন" : "Hotline";

  const stretchH = useSectionStretchHeight() ?? block.blockLayout?.minHeight;
  const rootStyle: CSSProperties | undefined = stretchH
    ? { minHeight: `${stretchH}px`, height: `${stretchH}px` }
    : undefined;

  return (
    <header
      className="lp-stretch-section relative flex h-full min-h-full w-full flex-1 flex-col overflow-hidden"
      style={rootStyle}
      data-maslama-vc="trust-topbar"
      data-fsp-topbar
    >
      {/* Row 1 — Aggressive ignite ribbon (marquee scrolls on mobile). */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#DC2626] via-[#EF4444] to-[#F97316] text-white">
        <div className="flex items-center justify-center gap-3 px-3 py-2 text-[12px] font-extrabold uppercase tracking-[0.18em] sm:text-[13px]">
          <Flame className="h-3.5 w-3.5 shrink-0 text-[#FACC15]" aria-hidden />
          <EditableText
            as="span"
            blockId={block.id}
            path="heading"
            value={block.heading?.trim() || marqueeDefault}
            placeholder={marqueeDefault}
            ariaLabel="Topbar marquee"
            className="truncate text-center"
          />
          <Flame className="h-3.5 w-3.5 shrink-0 text-[#FACC15]" aria-hidden />
        </div>
      </div>

      {/* Row 2 — Inkwell band with countdown + trust pills + hotline. */}
      <div className="bg-[#0F172A] text-white">
        <div className={`${fspMaxWide} ${fspGutter} py-2.5`}>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            {/* Countdown */}
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#EF4444] text-white shadow-[0_8px_18px_-6px_rgba(239,68,68,0.65)]">
                <Timer className="h-4 w-4" aria-hidden />
              </span>
              <div className="flex items-center gap-1.5">
                <CountdownCell value={hours} sub={labelHr} locale={locale} />
                <span className="font-display text-[14px] font-black text-[#FACC15]">:</span>
                <CountdownCell value={minutes} sub={labelMin} locale={locale} />
                <span className="font-display text-[14px] font-black text-[#FACC15]">:</span>
                <CountdownCell value={seconds} sub={labelSec} locale={locale} />
              </div>
            </div>

            {/* Trust pills — hidden on tiny phones to keep countdown legible */}
            <ul className="hidden min-w-0 flex-wrap items-center gap-1.5 sm:flex">
              {items.slice(0, 3).map((it, i) => {
                if (!it.name?.trim() && !editing) return null;
                const Icon = pickIcon(it.name);
                return (
                  <li
                    key={i}
                    className="relative inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.14em] text-white backdrop-blur"
                  >
                    <RemoveItemButton
                      blockId={block.id}
                      arrayPath="items"
                      index={i}
                      variant="chip"
                    />
                    <Icon className="h-3 w-3 text-[#FACC15]" aria-hidden />
                    <EditableText
                      as="span"
                      blockId={block.id}
                      path={`items.${i}.name`}
                      value={it.name}
                      placeholder="Trust pill"
                      ariaLabel={`Topbar pill ${i + 1}`}
                      className="truncate max-w-[18ch]"
                      removable={false}
                    />
                  </li>
                );
              })}
            </ul>
            {editing ? (
              <AddItemButton
                blockId={block.id}
                arrayPath="items"
                item={{ name: "Trust pill" }}
                label="Add pill"
              />
            ) : null}

            {/* Hotline */}
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] px-3 py-1.5 font-display text-[11.5px] font-black uppercase tracking-[0.14em] text-[#0F172A] shadow-[0_8px_18px_-6px_rgba(250,204,21,0.55)] transition hover:bg-[#EAB308]"
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden xs:inline">
                <EditableText
                  as="span"
                  blockId={block.id}
                  path="sectionLabel"
                  value={block.sectionLabel?.trim() || hotlineLabel}
                  placeholder={hotlineLabel}
                  ariaLabel="Hotline label"
                />
                :
              </span>
              <span className="tabular-nums">{settings.phoneNumber}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Row 3 — diagonal accent stripe seals the topbar */}
      <div className={fspDiagonalStripeThin} aria-hidden />
      {stretchH ? <div className="min-h-0 flex-1 bg-[#0F172A]" aria-hidden /> : null}
    </header>
  );
}

function CountdownCell({
  value,
  sub,
  locale,
}: {
  value: number;
  sub: string;
  locale: LandingThemeLocale;
}) {
  return (
    <span className="inline-flex flex-col items-center justify-center rounded-md bg-white px-2 py-0.5 text-[#0F172A] shadow-[0_2px_6px_rgba(15,23,42,0.18)]">
      <span className="font-display text-[14px] font-black leading-none tabular-nums sm:text-[15px]">
        {fspPadCountdownDigits(value, locale)}
      </span>
      <span className="font-display text-[8.5px] font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
        {sub}
      </span>
    </span>
  );
}
