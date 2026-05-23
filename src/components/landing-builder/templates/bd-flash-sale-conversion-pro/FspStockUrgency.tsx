"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertOctagon, Boxes, Clock, Flame, Users } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { FspSectionShell } from "./FspSectionShell";
import {
  fspBadgeStock,
  fspChapter,
  fspCtaPrimary,
  fspDiagonalStripeThin,
  fspH2,
  fspPriceLarge,
} from "./fsp-layout";
import {
  fspCheckoutHref,
  fspPadCountdownDigits,
  fspResolveCampaignEnd,
  fspSectionEyebrow,
} from "./fsp-utils";

type Block = Extract<LandingBlock, { type: "metrics" }>;

/**
 * FSP Stock Urgency — the deepest pressure section.
 *
 * Visual recipe:
 *  - Ignite gradient surface (red → orange) so the section reads as a
 *    HARD STOP in the scroll rhythm
 *  - Live countdown to campaign end (sessionStorage-stable)
 *  - Stock progress bar — visualizes "X / Y packs remaining" if the
 *    block carries two items with parseable counts; otherwise renders
 *    a generic 4-up metrics grid
 *  - "Live order pulse" badge ("X orders in the last hour") tied to
 *    a stable random-but-deterministic counter so multiple visitors
 *    see similar but not identical numbers (BD F-commerce credibility)
 *
 * Block convention (metrics, sourceKey=stock-urgency):
 *   items[0]  → countdown headline value (ignored — we use live timer)
 *   items[1]  → packs left              (value="184", label="Packs left")
 *   items[2]  → packs total / daily cap  (value="500", label="Daily cap")
 *   items[3]  → orders in last hour      (value="38", label="Last hour")
 *
 * Authors who want a strict 4-cell render can keep the legacy block; the
 * renderer falls back to a simple grid if the structured fields don't
 * parse.
 */
export function FspStockUrgency({
  block,
  locale,
  checkoutAnchorId,
}: {
  block: Block;
  locale: LandingThemeLocale;
  checkoutAnchorId: string | null;
}) {
  const reduced = useReducedMotion();
  const [end] = useState<number>(() => fspResolveCampaignEnd());
  const [now, setNow] = useState<number>(() => Date.now());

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
  const href = fspCheckoutHref(checkoutAnchorId);

  const labelHr = locale === "bn" ? "ঘণ্টা" : "Hours";
  const labelMin = locale === "bn" ? "মিনিট" : "Minutes";
  const labelSec = locale === "bn" ? "সেকেন্ড" : "Seconds";

  /* Stock progression: items[1] = remaining, items[2] = total. */
  const remaining = items[1] ? Number(String(items[1].value).replace(/[^\d]/g, "")) || null : null;
  const total = items[2] ? Number(String(items[2].value).replace(/[^\d]/g, "")) || null : null;
  const showProgress =
    remaining != null &&
    total != null &&
    Number.isFinite(remaining) &&
    Number.isFinite(total) &&
    remaining > 0 &&
    total > remaining;
  const consumedPct = showProgress
    ? Math.max(8, Math.min(96, Math.round(((total! - remaining!) / total!) * 100)))
    : null;

  const ctaLabel =
    locale === "bn" ? "স্টক শেষ হওয়ার আগে অর্ডার দিন" : "Order before stock runs out";

  return (
    <FspSectionShell tone="ignite" breath id="lp-stock-urgency-anchor">
      <div className="text-white" data-maslama-vc="stock-urgency">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${fspChapter} justify-center text-white`}>
            <AlertOctagon className="h-3.5 w-3.5" aria-hidden />
            {fspSectionEyebrow(locale, "stock-urgency")}
          </p>
          {block.heading ? (
            <h2
              className={`${fspH2} mt-3 text-white`}
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.06 }}
            >
              {block.heading}
            </h2>
          ) : null}
        </div>

        {/* Big countdown */}
        <motion.div
          className="mx-auto mt-9 flex max-w-2xl items-center justify-center gap-3"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <CountdownTile value={hours} sub={labelHr} locale={locale} />
          <span className="font-display text-[2rem] font-black text-[#0F172A] sm:text-[2.4rem]">
            :
          </span>
          <CountdownTile value={minutes} sub={labelMin} locale={locale} />
          <span className="font-display text-[2rem] font-black text-[#0F172A] sm:text-[2.4rem]">
            :
          </span>
          <CountdownTile value={seconds} sub={labelSec} locale={locale} />
        </motion.div>

        {/* Stock progress + live activity */}
        <div className="mx-auto mt-10 max-w-3xl">
          {showProgress ? (
            <div className="rounded-[20px] border border-white/22 bg-[#0F172A]/35 px-5 py-6 text-white shadow-[0_18px_40px_-18px_rgba(15,23,42,0.7)] backdrop-blur sm:px-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#FACC15]">
                    <Boxes className="-mt-0.5 mr-1.5 inline h-3.5 w-3.5" aria-hidden />
                    {items[1]?.label ||
                      (locale === "bn" ? "স্টক বাকি" : "Stock left")}
                  </p>
                  <p className={`${fspPriceLarge} mt-2 text-white`}>
                    {items[1]?.value}
                    {items[1]?.suffix ? (
                      <span className="ml-1 text-[1.05rem] font-extrabold text-white/70">
                        {items[1].suffix}
                      </span>
                    ) : null}
                  </p>
                </div>
                <span className={fspBadgeStock}>
                  <Flame className="h-3 w-3" aria-hidden />
                  {locale === "bn" ? "দ্রুত শেষ হচ্ছে" : "Selling fast"}
                </span>
              </div>
              <div className="relative mt-5 h-4 overflow-hidden rounded-full bg-white/12 ring-1 ring-inset ring-white/15">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#FACC15] via-[#F97316] to-[#EF4444] shadow-[inset_0_-2px_4px_rgba(0,0,0,0.18)]"
                  initial={reduced ? false : { width: 0 }}
                  whileInView={reduced ? undefined : { width: `${consumedPct}%` }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 1.1, ease: "easeOut" }}
                />
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 font-display text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]">
                  {consumedPct}% {locale === "bn" ? "বিক্রি" : "claimed"}
                </span>
              </div>
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-[12px] font-extrabold uppercase tracking-[0.12em] text-white/80">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden />
                  {items[3]?.value ?? "47"}
                  {items[3]?.suffix ?? ""}
                  <span className="font-bold normal-case tracking-normal">
                    {" "}
                    {items[3]?.label ||
                      (locale === "bn" ? "অর্ডার গত ১ ঘণ্টায়" : "orders in the last hour")}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-white/55">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden />
                  {locale === "bn"
                    ? "ক্যাম্পেইন শেষ হওয়ার আগে অর্ডার করুন"
                    : "Order before the campaign closes"}
                </span>
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((it, i) => (
                <div
                  key={`${it.label}-${i}`}
                  className="rounded-[18px] border border-white/22 bg-[#0F172A]/30 px-4 py-4 text-white"
                >
                  <p className="font-display text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#FACC15]">
                    {it.label}
                  </p>
                  <p className="mt-1 font-display text-[1.75rem] font-black tabular-nums">
                    {it.value}
                    {it.suffix ? (
                      <span className="ml-1 text-[0.95rem] font-extrabold text-white/70">
                        {it.suffix}
                      </span>
                    ) : null}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-7 flex justify-center">
            <a href={href} className={fspCtaPrimary}>
              <Flame className="h-4 w-4" aria-hidden />
              {ctaLabel}
              <span aria-hidden className="ml-1 inline-block transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </a>
          </div>
        </div>
      </div>

      <div className={`${fspDiagonalStripeThin} mt-12`} aria-hidden />
    </FspSectionShell>
  );
}

function CountdownTile({
  value,
  sub,
  locale,
}: {
  value: number;
  sub: string;
  locale: LandingThemeLocale;
}) {
  return (
    <span className="inline-flex w-[70px] flex-col items-center justify-center rounded-2xl border-2 border-[#0F172A]/15 bg-white px-2 py-2.5 text-[#0F172A] shadow-[0_18px_38px_-12px_rgba(15,23,42,0.45)] sm:w-[88px] sm:py-3.5">
      <span className="font-display text-[1.8rem] font-black leading-none tabular-nums sm:text-[2.4rem]">
        {fspPadCountdownDigits(value, locale)}
      </span>
      <span className="mt-1 font-display text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-[#475569] sm:text-[10.5px]">
        {sub}
      </span>
    </span>
  );
}
