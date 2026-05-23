/**
 * BD Trusted Brand Story Commerce (TBS) — layout / typography / surface tokens.
 *
 * Rhythm philosophy: BD PREMIUM TRUST + BRAND STORY commerce.
 * NOT flash-sale pressure. NOT western SaaS storytelling. NOT editorial luxury.
 *
 * The page should feel:
 *   WARM · PREMIUM · HUMAN · TRUSTED · POLISHED · HIGH-QUALITY
 *
 * Composition rules:
 *  - warm parchment/cream alternation (#FEFCE8 / #FFF7ED) with deep green chrome
 *  - generous product photography framing — emotional, not whitespace-minimal
 *  - soft shadows, rounded commercial radii (20–28px)
 *  - calm CTA hierarchy — green primary, amber accent for badges only
 *  - flowing asymmetric bands — story sections offset on desktop
 */

export const tbsGutter = "px-4 sm:px-6 lg:px-8";
export const tbsMax = "mx-auto w-full max-w-[76rem] min-w-0";
export const tbsMaxNarrow = "mx-auto w-full max-w-3xl min-w-0";

export const tbsSectionY = "py-12 sm:py-16 md:py-20";
export const tbsSectionYBreath = "py-14 sm:py-20 md:py-24";
export const tbsSectionYCompact = "py-8 sm:py-10 md:py-12";
export const tbsSectionYHero = "pb-0";

export const tbsEyebrow =
  "inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,#166534_22%,#E7E5E4)] bg-[#FEFCE8] px-3 py-1 font-display text-[11px] font-bold uppercase tracking-[0.16em] text-[#14532D]";

export const tbsChapter =
  "inline-flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.2em] text-[#166534]";

export const tbsH1 =
  "font-[family-name:var(--lp-font-display)] font-bold tracking-tight text-[#1C1917] text-pretty";

export const tbsH2 =
  "font-[family-name:var(--lp-font-display)] text-[1.6rem] font-bold leading-[1.16] tracking-tight text-[#1C1917] sm:text-[2rem] md:text-[2.35rem]";

export const tbsH3 =
  "font-[family-name:var(--lp-font-display)] text-lg font-bold leading-snug text-[#1C1917] sm:text-xl";

export const tbsLead =
  "max-w-prose text-[1.05rem] leading-relaxed text-[#44403C] sm:text-[1.1rem]";

export const tbsBody =
  "max-w-prose whitespace-pre-wrap text-[#57534E] leading-relaxed";

/** Green order CTA inside product cards — same fill as primary. */
export const tbsCtaOrder =
  "group inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#166534] px-6 py-3 font-display text-[14px] font-semibold text-white shadow-[0_16px_32px_-12px_rgba(22,101,52,0.4)] ring-1 ring-inset ring-white/20 transition hover:bg-[#14532D] sm:w-auto";

export const tbsCtaPrimary =
  "group inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#166534] px-7 py-3.5 font-display text-[15px] font-semibold tracking-tight text-white shadow-[0_20px_40px_-14px_rgba(22,101,52,0.45),0_6px_12px_-4px_rgba(28,25,23,0.12)] ring-1 ring-inset ring-white/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#14532D] hover:shadow-[0_24px_46px_-16px_rgba(22,101,52,0.52),0_8px_16px_-4px_rgba(28,25,23,0.14)] active:translate-y-0 sm:w-auto sm:min-w-[14.5rem]";

export const tbsCtaWarm =
  "group inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#F59E0B] px-7 py-3.5 font-display text-[15px] font-semibold tracking-tight text-[#1C1917] shadow-[0_18px_36px_-12px_rgba(245,158,11,0.42),0_6px_12px_-4px_rgba(28,25,23,0.1)] ring-1 ring-inset ring-[#1C1917]/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EA580C] hover:text-white active:translate-y-0 sm:w-auto sm:min-w-[14.5rem]";

export const tbsCtaSecondary =
  "inline-flex min-h-[50px] w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-[#166534] bg-transparent px-6 py-3 font-display text-[14px] font-semibold text-[#166534] transition hover:bg-[color-mix(in_srgb,#166534_8%,#FEFCE8)] sm:w-auto";

export const tbsCtaSoft =
  "inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl bg-[#FFF7ED] px-5 py-2.5 font-display text-[13px] font-semibold text-[#166534] ring-1 ring-inset ring-[color-mix(in_srgb,#166534_18%,#E7E5E4)] transition hover:bg-[#FEFCE8]";

export const tbsCard =
  "rounded-[24px] border border-[color-mix(in_srgb,#166534_12%,#E7E5E4)] bg-white shadow-[0_2px_8px_rgba(28,25,23,0.04),0_18px_40px_-20px_rgba(22,101,52,0.18)] transition-shadow duration-300 hover:shadow-[0_4px_12px_rgba(28,25,23,0.06),0_24px_48px_-20px_rgba(22,101,52,0.22)]";

export const tbsCardFeatured =
  "rounded-[26px] border-2 border-[color-mix(in_srgb,#F59E0B_55%,#166534)] bg-white shadow-[0_12px_28px_-8px_rgba(245,158,11,0.28),0_28px_56px_-22px_rgba(22,101,52,0.2)] ring-1 ring-inset ring-[color-mix(in_srgb,#F59E0B_25%,transparent)]";

export const tbsStoryCard =
  "rounded-[24px] border border-[color-mix(in_srgb,#166534_14%,#E7E5E4)] bg-[#FEFCE8]";

export const tbsChatCard =
  "relative rounded-[22px] rounded-tl-md border border-[color-mix(in_srgb,#166534_10%,#E7E5E4)] bg-white shadow-[0_12px_28px_-14px_rgba(28,25,23,0.12)]";

export const tbsTrustChip =
  "inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,#166534_16%,#E7E5E4)] bg-white px-3 py-1.5 font-display text-[12px] font-semibold text-[#1C1917] shadow-[0_2px_6px_rgba(28,25,23,0.04)]";

export const tbsBrandBadge =
  "inline-flex items-center gap-1.5 rounded-full bg-[#166534] px-3 py-1 font-display text-[11px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_8px_18px_-6px_rgba(22,101,52,0.4)]";

export const tbsPremiumBadge =
  "inline-flex items-center gap-1 rounded-full bg-[#F59E0B] px-2.5 py-1 font-display text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#1C1917]";

/** Aliases for hero / benefit sections. */
export const tbsLeafCard = tbsStoryCard;
export const tbsOfferBadge = tbsPremiumBadge;
export const tbsFreshBadge = tbsBrandBadge;

export const tbsGuaranteeTile =
  "rounded-[20px] border border-[color-mix(in_srgb,#166534_14%,#E7E5E4)] bg-[#FEFCE8] p-5 sm:p-6";

/** Prevent editor/preview `break-words` from breaking Bengali one glyph per line. */
export const tbsPackCopy =
  "text-pretty [overflow-wrap:normal] break-normal [word-break:normal] [hyphens:none]";

export const tbsRailCardW =
  "w-[min(88vw,20rem)] min-w-[17.5rem] sm:min-w-[18rem]";

export const tbsCheckoutBottomMobile =
  "pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))]" as const;
