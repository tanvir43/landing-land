"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { lbcChapter, lbcH2, lbcOfferFeaturedW } from "./lbc-layout";
import { LbcSectionShell } from "./LbcSectionShell";
import { lbcChapterLabel, lbcParseOfferBody } from "./lbc-utils";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

export function LbcCollectionOffer({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  return (
    <LbcSectionShell tone="veil" breath>
      <div data-maslama-vc="collection-offer">
        <p className={lbcChapter}>{lbcChapterLabel(locale, 6)}</p>
        {block.heading ? <h2 className={`${lbcH2} mt-4`}>{block.heading}</h2> : null}
        {block.subheading ? (
          <p className="mt-3 max-w-lg text-sm font-light text-[var(--lp-muted)]">{block.subheading}</p>
        ) : null}

        <div className="mt-14 grid gap-8 lg:grid-cols-2 lg:gap-12">
          {block.items.map((item, i) => {
            const { detail, price, note } = lbcParseOfferBody(item.body);
            const featured = i === 0;
            return (
              <article
                key={i}
                className={`${featured ? lbcOfferFeaturedW : ""} ${
                  featured ? "lg:col-span-1" : ""
                } flex flex-col border p-8 sm:p-10 ${
                  featured
                    ? "border-[var(--lp-accent)]/40 bg-[var(--lp-surface)]"
                    : "border-[var(--lp-border)]/50 bg-[var(--lp-surface)]/40"
                }`}
              >
                {featured ? (
                  <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--lp-accent)]">
                    {locale === "bn" ? "সিগনেচার" : "Signature"}
                  </p>
                ) : null}
                <LandingMediaSlot
                  slot="commerce.packageCard"
                  src={item.imageUrl?.trim() || null}
                  alt=""
                  loading="lazy"
                  className="w-full !aspect-[16/10] max-h-48 object-cover"
                  objectFit={item.imageObjectFit}
                  objectPosition={item.imageObjectPosition}
                />
                <h3 className="mt-6 font-display text-xl font-semibold text-[var(--lp-text)]">
                  {item.title}
                </h3>
                {detail ? <p className="mt-3 text-sm font-light text-[var(--lp-muted)]">{detail}</p> : null}
                {price ? (
                  <p className="mt-4 font-display text-lg tracking-wide text-[var(--lp-accent)]">{price}</p>
                ) : null}
                {note ? <p className="mt-2 text-xs text-[var(--lp-muted)]">{note}</p> : null}
              </article>
            );
          })}
        </div>
      </div>
    </LbcSectionShell>
  );
}
