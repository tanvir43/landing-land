/**
 * BD Video Sales Funnel Elite (VSF) — layout / typography / surface tokens.
 *
 * Rhythm: VIDEO AD → LANDING CONTINUITY → DEMONSTRATE → PROVE → CONVERT.
 * NOT flash-sale-only pressure (FSP) nor organic calm (BOCE). This is
 * TikTok/Facebook video-commerce native: cinematic dark hero, reel-like
 * proof density, thumb-zone orange CTAs, optional electric-blue gadget accents.
 *
 * Namespace `vsf*` is local so VSF never bleeds into FSP/BOCE/TBS.
 */

export const vsfGutter = "px-4 sm:px-6 lg:px-8";
export const vsfMax = "mx-auto w-full max-w-[78rem] min-w-0";
export const vsfMaxNarrow = "mx-auto w-full max-w-3xl min-w-0";
export const vsfMaxWide = "mx-auto w-full max-w-[88rem] min-w-0";

export const vsfSectionY = "py-10 sm:py-14 md:py-16";
export const vsfSectionYTight = "py-6 sm:py-8 md:py-10";
export const vsfSectionYBreath = "py-12 sm:py-16 md:py-20";
export const vsfSectionYHero = "pb-0 pt-0";

export const vsfEyebrow =
  "inline-flex items-center gap-2 rounded-full bg-[color-mix(in_srgb,#F97316_22%,#111827)] px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FACC15] ring-1 ring-inset ring-[color-mix(in_srgb,#FACC15_35%,transparent)]";

export const vsfEyebrowOnLight =
  "inline-flex items-center gap-2 rounded-full bg-[#1E293B] px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FACC15]";

export const vsfChapter =
  "inline-flex items-center gap-2 font-display text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#F97316]";

export const vsfH1 =
  "font-display font-extrabold tracking-tight text-pretty";

export const vsfH2 =
  "font-display text-[1.65rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2rem] md:text-[2.35rem]";

export const vsfH3 =
  "font-display text-lg font-extrabold leading-snug tracking-tight sm:text-xl";

export const vsfLead =
  "max-w-prose text-[1.05rem] leading-relaxed sm:text-[1.12rem]";

export const vsfBody =
  "max-w-prose whitespace-pre-wrap leading-relaxed";

export const vsfPriceHuge =
  "font-display tabular-nums font-black leading-none tracking-tight whitespace-nowrap [overflow-wrap:normal] [word-break:normal] text-[clamp(2.2rem,7.2vw,3.4rem)]";

export const vsfPriceStrike =
  "font-display tabular-nums font-bold text-[0.95rem] leading-none line-through opacity-70 sm:text-[1.05rem]";

export const vsfCtaPrimary =
  "group inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#F97316] px-7 py-3.5 font-display text-[15px] font-extrabold uppercase tracking-[0.08em] text-white shadow-[0_22px_40px_-12px_rgba(249,115,22,0.58),0_8px_18px_-8px_rgba(17,24,39,0.45)] ring-1 ring-inset ring-white/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EA580C] hover:shadow-[0_28px_46px_-14px_rgba(249,115,22,0.68)] active:translate-y-0 sm:w-auto sm:min-w-[15rem]";

export const vsfCtaOrder =
  "group inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#EF4444] px-7 py-3.5 font-display text-[15px] font-extrabold uppercase tracking-[0.08em] text-white shadow-[0_22px_40px_-12px_rgba(239,68,68,0.55),0_8px_18px_-8px_rgba(17,24,39,0.4)] ring-1 ring-inset ring-white/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#DC2626] active:translate-y-0 sm:w-auto sm:min-w-[15rem]";

export const vsfCtaPlay =
  "inline-flex min-h-[52px] min-w-[52px] items-center justify-center rounded-full bg-[#EF4444] text-white shadow-[0_18px_36px_-10px_rgba(239,68,68,0.65)] ring-2 ring-[#FACC15]/80 transition hover:scale-105 hover:bg-[#DC2626]";

export const vsfCtaOutlineOnDark =
  "inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-white/40 bg-white/6 px-6 py-3 font-display text-[14px] font-extrabold uppercase tracking-[0.08em] text-white backdrop-blur-sm transition hover:bg-white/14 sm:w-auto";

export const vsfCtaInline =
  "inline-flex items-center gap-1 font-display text-[13px] font-extrabold uppercase tracking-[0.12em] text-[#38BDF8] underline decoration-[#F97316] decoration-[3px] underline-offset-[5px] hover:text-[#FACC15]";

export const vsfCard =
  "relative rounded-[22px] border border-[color-mix(in_srgb,#1E293B_12%,#E2E8F0)] bg-white shadow-[0_4px_12px_rgba(30,41,59,0.08),0_22px_44px_-24px_rgba(17,24,39,0.22)]";

export const vsfCardFeatured =
  "relative rounded-[24px] border-2 border-[#38BDF8]/55 bg-white shadow-[0_20px_40px_-16px_rgba(56,189,248,0.35),0_28px_56px_-24px_rgba(249,115,22,0.28)] ring-1 ring-inset ring-[color-mix(in_srgb,#FACC15_40%,transparent)]";

export const vsfCardDark =
  "relative rounded-[22px] border border-white/12 bg-[#1E293B] text-white shadow-[0_24px_48px_-20px_rgba(0,0,0,0.5)] ring-1 ring-inset ring-white/8";

export const vsfCardReel =
  "relative overflow-hidden rounded-[20px] border border-[color-mix(in_srgb,#1E293B_10%,#E2E8F0)] bg-[#0F172A] shadow-[0_16px_32px_-14px_rgba(17,24,39,0.35)]";

export const vsfBadgeOffer =
  "inline-flex items-center gap-1.5 rounded-md bg-[#FACC15] px-2.5 py-1 font-display text-[11px] font-black uppercase tracking-[0.16em] text-[#111827]";

export const vsfBadgeLive =
  "inline-flex items-center gap-1.5 rounded-full bg-[#EF4444] px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.14em] text-white shadow-[0_8px_18px_-6px_rgba(239,68,68,0.55)]";

export const vsfBadgeTrending =
  "inline-flex items-center gap-1.5 rounded-full bg-[#38BDF8]/20 px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#38BDF8] ring-1 ring-inset ring-[#38BDF8]/40";

export const vsfTrustChipDark =
  "inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 font-display text-[11.5px] font-extrabold tracking-tight text-white backdrop-blur";

/** Editor-only inset so the remove (×) control doesn’t cover chip label text. */
export const vsfEditorRemovePad = "pr-8";

/** Editor-only inset for larger cards with a top-right remove control. */
export const vsfEditorRemovePadCard = "pr-8 pt-8";

export const vsfFilmGrain =
  "pointer-events-none absolute inset-0 -z-[1] opacity-[0.14] mix-blend-overlay bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIj48ZmVUdXJidWxlbmNlIHR5cGU9ImZyYWN0YWxOb2lzZSIgYmFzZUZyZXF1ZW5jeT0iLjciIG51bU9jdGF2ZXM9IjQiIHN0aXRjaFRpbGVzPSJzdGl0Y2giLz48L2ZpbHRlcj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWx0ZXI9InVybCgjYSkiIG9wYWNpdHk9Ii4zNSIvPjwvc3ZnPg==')]";

export const vsfScanline =
  "pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#38BDF8]/60 to-transparent";

export const vsfRailCardW =
  "w-[min(84vw,20rem)] sm:w-[min(48vw,21.5rem)] lg:w-auto";

export const vsfCheckoutBottomMobile =
  "pb-[calc(7.25rem+env(safe-area-inset-bottom,0px))]" as const;
