"use client";

import { useEffect, useState } from "react";
import { Flame, PhoneCall, PlayCircle, Truck, TrendingUp } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { LandingSettings } from "@/components/landing/types";
import { vsfGutter, vsfMaxWide } from "./vsf-layout";
import { vsfPadCountdownDigits, vsfResolveCampaignEnd } from "./vsf-utils";

type Block = Extract<LandingBlock, { type: "logo-strip" }>;

export function VsfTopbar({
  block,
  settings,
  locale,
}: {
  block: Block;
  settings: LandingSettings;
  locale: LandingThemeLocale;
}) {
  const [end] = useState(() => vsfResolveCampaignEnd());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const remain = Math.max(0, end - now);
  const totalSec = Math.floor(remain / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  const marquee =
    block.heading?.trim() ||
    (locale === "bn"
      ? "ভিডিও অফার লাইভ · ট্রেন্ডিং · ফ্রি ডেলিভারি · ক্যাশ অন ডেলিভারি"
      : "VIDEO OFFER LIVE · TRENDING · FREE DELIVERY · COD");

  const items = block.items.slice(0, 3);
  const tel = settings.phoneNumber?.trim();
  const telHref = tel ? `tel:${tel.replace(/\s/g, "")}` : null;

  const PILL_MAP: Array<{ regex: RegExp; Icon: typeof Truck }> = [
    { regex: /(deliver|ডেলিভারি|express)/i, Icon: Truck },
    { regex: /(cod|cash|ক্যাশ)/i, Icon: Truck },
    { regex: /(trend|ট্রেন্ড|viral|ভিডিও)/i, Icon: TrendingUp },
    { regex: /(hotline|call|হটলাইন|কল)/i, Icon: PhoneCall },
  ];
  const pickIcon = (label: string) => {
    for (const { regex, Icon } of PILL_MAP) if (regex.test(label)) return Icon;
    return PlayCircle;
  };

  return (
    <header className="relative w-full min-w-0 overflow-hidden bg-[#111827] text-white">
      <div className="bg-gradient-to-r from-[#1E293B] via-[#111827] to-[#1E293B] py-2">
        <div className={`${vsfMaxWide} ${vsfGutter} flex items-center justify-center gap-2`}>
          <Flame className="h-3.5 w-3.5 shrink-0 text-[#FACC15]" aria-hidden />
          <p className="truncate font-display text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-[#FACC15] sm:text-[11px]">
            {marquee}
          </p>
          <Flame className="h-3.5 w-3.5 shrink-0 text-[#FACC15]" aria-hidden />
        </div>
      </div>

      <div className={`${vsfMaxWide} ${vsfGutter} flex flex-wrap items-center justify-between gap-2 py-2.5`}>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EF4444] px-2.5 py-1 font-display text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-white">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FACC15] opacity-75" aria-hidden />
            <span className="relative h-2 w-2 rounded-full bg-[#FACC15]" aria-hidden />
          </span>
          {locale === "bn" ? "লাইভ" : "Live"}
          <span className="ml-1 tabular-nums text-white/95">
            {vsfPadCountdownDigits(hours, locale)}:{vsfPadCountdownDigits(minutes, locale)}:
            {vsfPadCountdownDigits(seconds, locale)}
          </span>
        </span>

        <ul className="flex flex-wrap items-center gap-2">
          {items.map((it, i) => {
            const Icon = pickIcon(it.name);
            return (
              <li
                key={i}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/6 px-2.5 py-1 font-display text-[10.5px] font-extrabold tracking-tight text-white/92"
              >
                <Icon className="h-3 w-3 text-[#38BDF8]" aria-hidden />
                {it.name}
              </li>
            );
          })}
        </ul>

        {telHref ? (
          <a
            href={telHref}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F97316] px-3 py-1 font-display text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-white shadow-[0_10px_22px_-8px_rgba(249,115,22,0.55)]"
          >
            <PhoneCall className="h-3 w-3" aria-hidden />
            {locale === "bn" ? "হটলাইন" : "Hotline"}
          </a>
        ) : null}
      </div>
      <div
        className="h-1 w-full bg-[repeating-linear-gradient(90deg,#38BDF8_0_12px,#F97316_12px_24px,#FACC15_24px_36px)]"
        aria-hidden
      />
    </header>
  );
}
