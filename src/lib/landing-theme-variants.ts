import type { LandingTheme } from "@/lib/landing-blocks";
import type { ThemeVariantSummary } from "@/lib/landing-templates/types";

/**
 * Curated surface tokens for landing pages — applied only when a valid
 * `themeVariant` is present so legacy rows without a variant keep
 * `LIGHT_DEFAULTS` / `DARK_DEFAULTS` behaviour.
 */
export type LandingThemeSurfacePack = {
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  border: string;
  /**
   * Curated conversion fill (category skins). When set, checkout and
   * `--lp-conversion-cta-*` use this hex exactly — no accent hue sweep.
   */
  cta?: string;
  /** Optional strip / chrome fill (exposed as `--lp-topbar`). */
  topbar?: string;
  /** Soft section tint (exposed as `--lp-highlight`; MFC alternates may use it). */
  highlight?: string;
};

export type LandingCuratedThemeVariant = {
  id: string;
  templateId: "minimal-fast-commerce" | "flash-deal-funnel" | "story-led-trust-commerce";
  /** Short English label for admin / API. */
  label: string;
  labelBn: string;
  /** One-line emotional positioning (admin helper). */
  mood: string;
  /** Brand colours + optional bg mode + display font mood. */
  theme: Pick<LandingTheme, "primary" | "accent" | "bgStyle" | "fontDisplay"> &
    Partial<Pick<LandingTheme, "defaultLocale">>;
  surfaces?: LandingThemeSurfacePack;
};

const TEMPLATE_IDS_WITH_VARIANTS = new Set<string>([
  "minimal-fast-commerce",
  "flash-deal-funnel",
  "story-led-trust-commerce",
]);

/** R1 — Minimal Fast Commerce */
const MFC_VARIANTS: readonly LandingCuratedThemeVariant[] = [
  {
    id: "mfc-basalt",
    templateId: "minimal-fast-commerce",
    label: "Basalt & Teal",
    labelBn: "বেসাল্ট ও টিল",
    mood: "Bright bazaar daylight — crisp teal on airy white for gadgets and kitchen impulse buys.",
    theme: {
      primary: "#0f7663",
      accent: "#14b8a8",
      bgStyle: "light",
      fontDisplay: "sans",
    },
    surfaces: {
      bg: "#f0fdfa",
      surface: "#ffffff",
      surfaceAlt: "#ccfbf1",
      text: "#042f2e",
      muted: "#115e59",
      border: "#5eead4",
    },
  },
  {
    id: "mfc-canopy",
    templateId: "minimal-fast-commerce",
    label: "Canopy & Amber",
    labelBn: "ক্যানোপি ও অ্যাম্বার",
    mood: "Sunny haat-row energy — vivid green and gold for pantry, gur, and seasonal picks.",
    theme: {
      primary: "#15803d",
      accent: "#f59e0b",
      bgStyle: "light",
      fontDisplay: "sans",
    },
    surfaces: {
      bg: "#f7fef9",
      surface: "#ffffff",
      surfaceAlt: "#ecfccb",
      text: "#14532d",
      muted: "#3f6212",
      border: "#86efac",
    },
  },
  {
    id: "mfc-oxblood",
    templateId: "minimal-fast-commerce",
    label: "Oxblood & Brass",
    labelBn: "অক্সব্লাড ও ব্রাস",
    mood: "Warm counter glow — high-visibility orange and cream for honey, shutki, and craft.",
    theme: {
      primary: "#c2410c",
      accent: "#f59e0b",
      bgStyle: "light",
      fontDisplay: "sans",
    },
    surfaces: {
      bg: "#fff7ed",
      surface: "#ffffff",
      surfaceAlt: "#ffedd5",
      text: "#431407",
      muted: "#9a3412",
      border: "#fdba74",
    },
  },
] as const;

/** R2 — Flash Deal Funnel */
const FDF_VARIANTS: readonly LandingCuratedThemeVariant[] = [
  {
    id: "fdf-signal",
    templateId: "flash-deal-funnel",
    label: "Signal & Ember",
    labelBn: "সিগনাল ও এমবার",
    mood: "Bright promo strip — electric blue and orange for COD flash deals and bundle urgency.",
    theme: {
      primary: "#1d4ed8",
      accent: "#ea580c",
      bgStyle: "light",
      fontDisplay: "sans",
    },
    surfaces: {
      bg: "#eff6ff",
      surface: "#ffffff",
      surfaceAlt: "#dbeafe",
      text: "#0f172a",
      muted: "#334155",
      border: "#93c5fd",
    },
  },
  {
    id: "fdf-velvet",
    templateId: "flash-deal-funnel",
    label: "Velvet & Rose",
    labelBn: "ভেলভেট ও রোজ",
    mood: "High-key beauty flash — vivid magenta on soft pink for bundles and gift sets.",
    theme: {
      primary: "#86198f",
      accent: "#e11d48",
      bgStyle: "light",
      fontDisplay: "sans",
    },
    surfaces: {
      bg: "#fdf2f8",
      surface: "#ffffff",
      surfaceAlt: "#fce7f3",
      text: "#4a044e",
      muted: "#831843",
      border: "#f9a8d4",
    },
  },
  {
    id: "fdf-midnight",
    templateId: "flash-deal-funnel",
    label: "Lime & Market Day",
    labelBn: "লাইম ও বাজারের দিন",
    mood: "Sun-washed stall energy — lime and forest green on bright white for high-contrast COD rails.",
    theme: {
      primary: "#166534",
      accent: "#84cc16",
      bgStyle: "light",
      fontDisplay: "sans",
    },
    surfaces: {
      bg: "#f7fee7",
      surface: "#ffffff",
      surfaceAlt: "#ecfccb",
      text: "#14532d",
      muted: "#3f6212",
      border: "#bef264",
    },
  },
] as const;

/** R3 — Story-Led Trust Commerce */
const SLTR_VARIANTS: readonly LandingCuratedThemeVariant[] = [
  {
    id: "sltr-ledger",
    templateId: "story-led-trust-commerce",
    label: "Ledger & Umber",
    labelBn: "লেজার ও আম্বার",
    mood: "Sunlit documentary trust — warm amber and butter yellow on bright paper for food and heritage goods.",
    theme: {
      primary: "#b45309",
      accent: "#eab308",
      bgStyle: "light",
      fontDisplay: "serif",
    },
    surfaces: {
      bg: "#fffbeb",
      surface: "#ffffff",
      surfaceAlt: "#fef3c7",
      text: "#422006",
      muted: "#92400e",
      border: "#fde68a",
    },
  },
  {
    id: "sltr-grove",
    templateId: "story-led-trust-commerce",
    label: "Grove & Olive",
    labelBn: "গ্রোভ ও অলিভ",
    mood: "Fresh farm-row clarity — vivid greens on mint-white for honey, produce, and organic batches.",
    theme: {
      primary: "#15803d",
      accent: "#65a30d",
      bgStyle: "light",
      fontDisplay: "serif",
    },
    surfaces: {
      bg: "#f0fdf4",
      surface: "#ffffff",
      surfaceAlt: "#dcfce7",
      text: "#14532d",
      muted: "#3f6212",
      border: "#86efac",
    },
  },
  {
    id: "sltr-dusk",
    templateId: "story-led-trust-commerce",
    label: "Dusk & Brass",
    labelBn: "ডাস্ক ও ব্রাস",
    mood: "Clean daylight editorial — royal blue and gold accents on crisp white for modern trust blocks.",
    theme: {
      primary: "#1d4ed8",
      accent: "#eab308",
      bgStyle: "light",
      fontDisplay: "sans",
    },
    surfaces: {
      bg: "#f8fafc",
      surface: "#ffffff",
      surfaceAlt: "#eff6ff",
      text: "#0f172a",
      muted: "#475569",
      border: "#bfdbfe",
    },
  },
] as const;

const ALL_VARIANTS: readonly LandingCuratedThemeVariant[] = [
  ...MFC_VARIANTS,
  ...FDF_VARIANTS,
  ...SLTR_VARIANTS,
];

const VARIANT_BY_ID: Readonly<Record<string, LandingCuratedThemeVariant>> = Object.freeze(
  Object.fromEntries(ALL_VARIANTS.map((v) => [v.id, v])),
);

export function templateSupportsThemeVariants(templateId: string | null | undefined): boolean {
  return Boolean(templateId && TEMPLATE_IDS_WITH_VARIANTS.has(templateId));
}

export function listThemeVariantsForTemplate(
  templateId: string,
): readonly LandingCuratedThemeVariant[] {
  return ALL_VARIANTS.filter((v) => v.templateId === templateId);
}

export function getDefaultThemeVariantId(templateId: string): string | undefined {
  const list = listThemeVariantsForTemplate(templateId);
  return list[0]?.id;
}

export function getLandingThemeVariantById(
  variantId: string | null | undefined,
): LandingCuratedThemeVariant | undefined {
  if (!variantId || typeof variantId !== "string") return undefined;
  const id = variantId.trim();
  if (!id) return undefined;
  return VARIANT_BY_ID[id];
}

export function variantBelongsToTemplate(variantId: string, templateId: string): boolean {
  const v = getLandingThemeVariantById(variantId);
  return Boolean(v && v.templateId === templateId);
}

/**
 * Resolves a full persisted `LandingTheme` for a new page: copies catalog
 * defaults, then overlays the chosen (or default) curated variant.
 */
export function mergeTemplateThemeWithVariant(
  baseTheme: LandingTheme,
  templateId: string,
  variantId: string | null | undefined,
): LandingTheme {
  if (!templateSupportsThemeVariants(templateId)) {
    return { ...baseTheme };
  }
  const vid =
    typeof variantId === "string" && variantId.trim() && variantBelongsToTemplate(variantId.trim(), templateId)
      ? variantId.trim()
      : getDefaultThemeVariantId(templateId);
  if (!vid) return { ...baseTheme };
  const preset = getLandingThemeVariantById(vid);
  if (!preset) return { ...baseTheme };
  return {
    ...baseTheme,
    ...preset.theme,
    themeVariant: vid,
    commerceCategorySkin: undefined,
  };
}

export function themeVariantSummariesForApi(templateId: string): ThemeVariantSummary[] {
  return listThemeVariantsForTemplate(templateId).map((v) => ({
    id: v.id,
    label: v.label,
    labelBn: v.labelBn,
    mood: v.mood,
  }));
}
