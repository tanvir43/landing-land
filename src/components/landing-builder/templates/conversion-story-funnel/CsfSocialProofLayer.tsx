"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { csfChapter, csfH2 } from "./csf-layout";
import { csfChapterLabel, csfLeadingVar, csfPreferCompactLayout } from "./csf-utils";

type Block = Extract<LandingBlock, { type: "testimonials" }>;

const cardBodyClass =
  "min-w-0 flex-1 text-left text-sm leading-relaxed text-[var(--lp-text)] text-pretty font-bengali [overflow-wrap:normal] [word-break:normal] sm:text-[0.9375rem]";

function cardShellClass(emphasized: boolean, mobileRail: boolean) {
  const width = mobileRail
    ? "w-[min(88vw,20.5rem)] shrink-0 snap-center"
    : "w-[min(88vw,20.5rem)] shrink-0 snap-center md:w-auto md:shrink";
  return `flex min-h-0 ${width} flex-col rounded-[var(--lp-radius-lg)] border p-5 sm:p-6 ${
    emphasized
      ? "border-[var(--lp-accent)]/40 bg-[var(--lp-surface)] shadow-[0_16px_40px_-20px_rgba(0,0,0,0.15)]"
      : "border-[var(--lp-border)] bg-[var(--lp-surface-alt)]/50"
  }`;
}

function Stars({ n }: { n: number }) {
  const capped = Math.min(5, Math.max(0, Math.round(n)));
  return (
    <p
      className="mb-3 flex flex-nowrap gap-0.5 text-[0.95rem] leading-none text-[var(--lp-accent)]"
      aria-label={`${capped} of 5 stars`}
    >
      {Array.from({ length: capped }, (_, j) => (
        <span key={j} aria-hidden>
          ★
        </span>
      ))}
      {Array.from({ length: 5 - capped }, (_, j) => (
        <span key={`e-${j}`} className="text-[var(--lp-border)]" aria-hidden>
          ★
        </span>
      ))}
    </p>
  );
}

function TestimonialCard({
  item,
  emphasized,
  mobileRail,
}: {
  item: Block["items"][number];
  emphasized: boolean;
  mobileRail: boolean;
}) {
  const img = item.imageUrl?.trim();
  return (
    <li className={cardShellClass(emphasized, mobileRail)}>
      {img ? (
        <LandingMediaSlot slot="commerce.socialProof" src={img} alt="" className="mb-4 w-full" />
      ) : null}
      {typeof item.rating === "number" ? <Stars n={item.rating} /> : null}
      <p className={cardBodyClass}>{item.body}</p>
      <p className="mt-4 text-left text-xs font-medium text-[var(--lp-muted)]">{item.name}</p>
    </li>
  );
}

/**
 * Social proof — readable Bengali body copy; mobile snap rail (not three crushed columns).
 */
export function CsfSocialProofLayer({
  block,
  locale,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const leading = csfLeadingVar(locale);
  const editorMobile = csfPreferCompactLayout(previewViewport);
  const headingClass = locale === "bn" ? `${csfH2} font-bengali` : csfH2;

  const listClass = editorMobile
    ? "mt-8 flex list-none gap-4 overflow-x-auto overscroll-x-contain snap-x snap-mandatory p-0 pb-1 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    : "mt-8 flex list-none gap-4 overflow-x-auto overscroll-x-contain snap-x snap-mandatory p-0 pb-1 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] md:mt-10 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:snap-none xl:grid-cols-3 [&::-webkit-scrollbar]:hidden";

  return (
    <div className="min-w-0">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-6">
        <div className="min-w-0">
          <p className={csfChapter}>{csfChapterLabel(locale, 6)}</p>
          {block.heading ? (
            <h2
              className={`${headingClass} mt-3 max-w-2xl text-balance`}
              style={{ lineHeight: locale === "bn" ? 1.35 : 1.15 }}
            >
              {block.heading}
            </h2>
          ) : null}
        </div>
        <p className="shrink-0 text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-muted)] md:max-w-[11rem] md:text-right">
          {block.asideCaption?.trim() ||
            (locale === "bn" ? "গ্রাহকের মেসেজ" : "Buyer messages")}
        </p>
      </div>

      <ul className={listClass} style={{ lineHeight: leading }}>
        {block.items.map((item, i) => (
          <TestimonialCard
            key={i}
            item={item}
            emphasized={i === 1}
            mobileRail={editorMobile}
          />
        ))}
      </ul>
    </div>
  );
}
