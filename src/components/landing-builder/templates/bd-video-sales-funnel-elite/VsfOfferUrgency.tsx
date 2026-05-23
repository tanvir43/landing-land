"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Clock, Flame, Package, Truck } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { VsfSectionShell } from "./VsfSectionShell";
import { vsfBadgeLive, vsfChapter, vsfCtaPrimary, vsfH2 } from "./vsf-layout";
import {
  vsfCheckoutHref,
  vsfPadCountdownDigits,
  vsfResolveCampaignEnd,
  vsfSectionEyebrow,
} from "./vsf-utils";

type Block = Extract<LandingBlock, { type: "metrics" }>;

export function VsfOfferUrgency({
  block,
  locale,
  checkoutAnchorId,
}: {
  block: Block;
  locale: LandingThemeLocale;
  checkoutAnchorId: string | null;
}) {
  const reduced = useReducedMotion();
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

  const items = block.items;
  const href = vsfCheckoutHref(checkoutAnchorId);
  const ctaLabel =
    locale === "bn" ? "অফার শেষ হওয়ার আগে অর্ডার করুন" : "Order before offer ends";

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
        initial={reduced ? false : { opacity: 0, y: 16 }}
        whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${vsfChapter} justify-center text-[#FACC15]`}>
            <Flame className="h-3.5 w-3.5" aria-hidden />
            {vsfSectionEyebrow(locale, "offer-urgency")}
          </p>
          {block.heading ? (
            <h2
              className={`${vsfH2} mt-3`}
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.08 }}
            >
              {block.heading}
            </h2>
          ) : null}
          <span className={`${vsfBadgeLive} mt-4`}>
            <Clock className="h-3 w-3" aria-hidden />
            {locale === "bn" ? "লাইভ কাউন্টডাউন" : "Live countdown"}
          </span>
        </div>

        <div className="mt-8 flex justify-center gap-3 tabular-nums font-display text-2xl font-black sm:text-3xl">
          {[
            { v: hours, l: locale === "bn" ? "ঘণ্টা" : "Hr" },
            { v: minutes, l: locale === "bn" ? "মিনিট" : "Min" },
            { v: seconds, l: locale === "bn" ? "সেকেন্ড" : "Sec" },
          ].map(({ v, l }) => (
            <div
              key={l}
              className="flex min-w-[4.5rem] flex-col items-center rounded-2xl bg-[#111827]/35 px-3 py-3 ring-1 ring-inset ring-white/25"
            >
              <span>{vsfPadCountdownDigits(v, locale)}</span>
              <span className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/85">
                {l}
              </span>
            </div>
          ))}
        </div>

        {showProgress ? (
          <div className="mx-auto mt-10 max-w-lg">
            <div className="flex justify-between font-display text-[11px] font-extrabold uppercase tracking-[0.12em]">
              <span>{locale === "bn" ? "স্টক বাকি" : "Stock left"}</span>
              <span>
                {items[1]?.value}
                {items[1]?.suffix ?? ""}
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
              className="rounded-2xl border border-white/20 bg-[#111827]/25 px-3 py-4 text-center backdrop-blur"
            >
              <p className="font-display text-xl font-black tabular-nums sm:text-2xl">
                {it.value}
                {it.suffix ? (
                  <span className="text-sm font-extrabold">{it.suffix}</span>
                ) : null}
              </p>
              <p className="mt-1 font-display text-[10px] font-extrabold uppercase tracking-[0.12em] text-white/85">
                {it.label}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-[12px] font-extrabold uppercase tracking-[0.1em] text-white/90">
          <span className="inline-flex items-center gap-1.5">
            <Truck className="h-4 w-4" aria-hidden />
            {locale === "bn" ? "২৪-৪৮ ঘণ্টা ডেলিভারি" : "24–48h delivery"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Package className="h-4 w-4" aria-hidden />
            {locale === "bn" ? "সীমিত স্টক" : "Limited stock"}
          </span>
        </div>

        <div className="mt-8 flex justify-center">
          <a href={href} className={vsfCtaPrimary}>
            {ctaLabel}
          </a>
        </div>
      </motion.div>
    </VsfSectionShell>
  );
}
