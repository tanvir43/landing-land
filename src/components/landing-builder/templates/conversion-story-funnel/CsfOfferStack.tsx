"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { csfChapter, csfH2, csfOfferCardW } from "./csf-layout";
import { csfChapterLabel } from "./csf-utils";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

function parseOfferBody(body: string): {
  anchor: string | null;
  price: string | null;
  detail: string | null;
  badge: string | null;
} {
  const lines = body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let anchor: string | null = null;
  let price: string | null = null;
  let detail: string | null = null;
  let badge: string | null = null;
  for (const line of lines) {
    if (/^was|আগে|~~/i.test(line) || line.includes("~~")) {
      anchor = line.replace(/~~/g, "");
    } else if (/[৳$]/.test(line) || /^\s*৳/.test(line)) {
      price = line;
    } else if (/best|সেরা|popular|জনপ্রিয়/i.test(line)) {
      badge = line;
    } else if (!detail) {
      detail = line;
    }
  }
  return { anchor, price, detail, badge };
}

/**
 * Offer stack — bundle psychology, price anchoring, value hierarchy.
 */
export function CsfOfferStack({ block, locale }: { block: Block; locale: LandingThemeLocale }) {
  const scrollHint =
    locale === "bn" ? "সেরা মূল্যের প্যাক — বেছে নিন" : "Best-value packs — pick yours";

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <p className={csfChapter}>{csfChapterLabel(locale, 7)}</p>
      {block.heading ? <h2 className={`${csfH2} mt-3`}>{block.heading}</h2> : null}
      <p className="mt-2 max-w-lg text-sm text-[var(--lp-muted)]">
        {block.subheading?.trim() || scrollHint}
      </p>

      <div className="mt-8 flex min-w-0 w-full snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-2 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {block.items.map((item, i) => {
          const { anchor, price, detail, badge } = parseOfferBody(item.body);
          const featured = i === 0;
          return (
            <article
              key={i}
              className={`${csfOfferCardW} shrink-0 snap-start rounded-[var(--lp-radius-lg)] border p-4 ${
                featured
                  ? "border-[var(--lp-accent)]/50 bg-[var(--lp-surface)] shadow-[0_20px_44px_-22px_rgba(0,0,0,0.2)] ring-1 ring-[var(--lp-accent)]/20"
                  : "border-[var(--lp-border)] bg-[var(--lp-surface-alt)]/60"
              }`}
            >
              {badge || featured ? (
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-accent)]">
                  {badge || (locale === "bn" ? "সেরা মূল্য" : "Best value")}
                </p>
              ) : null}
              <LandingMediaSlot
                slot="commerce.packageCard"
                src={item.imageUrl?.trim() || null}
                alt=""
                loading="lazy"
                className="w-full"
                objectFit={item.imageObjectFit}
                objectPosition={item.imageObjectPosition}
              />
              <h3 className="mt-3 font-display text-base font-semibold leading-snug text-[var(--lp-text)]">
                {item.title}
              </h3>
              <div className="mt-3 space-y-1">
                {anchor ? (
                  <p className="text-xs text-[var(--lp-muted)] line-through">{anchor}</p>
                ) : null}
                {price ? (
                  <p className="tabular-nums text-lg font-semibold text-[var(--lp-text)]">{price}</p>
                ) : null}
                {detail ? <p className="text-xs leading-relaxed text-[var(--lp-muted)]">{detail}</p> : null}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
