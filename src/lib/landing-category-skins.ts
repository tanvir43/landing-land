import type { LandingTheme } from "@/lib/landing-blocks";
import type { LandingThemeSurfacePack } from "@/lib/landing-theme-variants";

/** Template families that support curated category skins (R1–R3 + Standard S1 / S2 + Premium P1 / P2 / P3). */
export const CATEGORY_SKIN_TEMPLATE_IDS = new Set<string>([
  "minimal-fast-commerce",
  "flash-deal-funnel",
  "story-led-trust-commerce",
  "structured-trust-commerce",
  "story-commerce-experience",
  "conversion-story-funnel",
  "luxury-brand-commerce",
  "bd-organic-commerce-elite",
  "bd-trusted-brand-story-commerce",
]);

export type CommerceCategoryId =
  | "organic-food-grocery"
  | "electronics-gadgets"
  | "fashion"
  | "garments";

export type CommerceCategorySkinSummary = {
  id: CommerceCategoryId;
  label: string;
  labelBn: string;
  mood: string;
  /** Primary, accent, page bg preview */
  swatches: readonly [string, string, string];
};

/** Curated vertical palette: same commerce skin for R1 / R2 / R3 (typography varies by template). */
type CommerceVerticalPalette = {
  theme: Pick<LandingTheme, "primary" | "accent" | "bgStyle" | "fontDisplay"> &
    Partial<Pick<LandingTheme, "defaultLocale">>;
  surfaces: LandingThemeSurfacePack;
};

const PALETTE_ORGANIC: CommerceVerticalPalette = {
  theme: {
    primary: "#166534",
    accent: "#F59E0B",
    bgStyle: "light",
    fontDisplay: "sans",
  },
  surfaces: {
    bg: "#F7FDF8",
    surface: "#FFFFFF",
    surfaceAlt: "#F0FDF4",
    text: "#163020",
    muted: "#4B6354",
    border: "#D7E8DA",
    cta: "#F59E0B",
    topbar: "#14532D",
    highlight: "#ECFDF3",
  },
};

const PALETTE_ELECTRONICS: CommerceVerticalPalette = {
  theme: {
    primary: "#0F172A",
    accent: "#2563EB",
    bgStyle: "light",
    fontDisplay: "sans",
  },
  surfaces: {
    bg: "#F8FAFC",
    surface: "#FFFFFF",
    surfaceAlt: "#EFF6FF",
    text: "#0F172A",
    muted: "#475569",
    border: "#D6E2F0",
    cta: "#2563EB",
    topbar: "#111827",
    highlight: "#DBEAFE",
  },
};

const PALETTE_FASHION: CommerceVerticalPalette = {
  theme: {
    primary: "#111111",
    accent: "#C8A96B",
    bgStyle: "light",
    fontDisplay: "sans",
  },
  surfaces: {
    bg: "#FAF7F2",
    surface: "#FFFFFF",
    surfaceAlt: "#FFF8F0",
    text: "#161616",
    muted: "#5C554D",
    border: "#E8DDD0",
    cta: "#111111",
    topbar: "#181818",
    highlight: "#F6EFE5",
  },
};

const PALETTE_GARMENTS: CommerceVerticalPalette = {
  theme: {
    primary: "#BE185D",
    accent: "#F43F5E",
    bgStyle: "light",
    fontDisplay: "sans",
  },
  surfaces: {
    bg: "#FFF7FA",
    surface: "#FFFFFF",
    surfaceAlt: "#FFF5F7",
    text: "#2B1220",
    muted: "#6B4256",
    border: "#FFD5E3",
    cta: "#F43F5E",
    topbar: "#9D174D",
    highlight: "#FFF0F5",
  },
};

const CATEGORY_META: Record<
  CommerceCategoryId,
  Omit<CommerceCategorySkinSummary, "swatches">
> = {
  "organic-food-grocery": {
    id: "organic-food-grocery",
    label: "Organic / grocery",
    labelBn: "অর্গানিক / মুদি",
    mood: "Fresh, healthy, trustworthy, energetic — natural greens, warm orange CTA.",
  },
  "electronics-gadgets": {
    id: "electronics-gadgets",
    label: "Electronics / gadgets",
    labelBn: "ইলেকট্রনিক্স / গ্যাজেট",
    mood: "Premium, futuristic, sharp — dark navy structure, electric blue conversion.",
  },
  fashion: {
    id: "fashion",
    label: "Fashion",
    labelBn: "ফ্যাশন",
    mood: "Luxury, editorial, elegant — black structure, muted gold accents.",
  },
  garments: {
    id: "garments",
    label: "Garments",
    labelBn: "গার্মেন্টস",
    mood: "Trendy, youthful, social-commerce — energetic pink/red, high-visibility CTA.",
  },
};

export type LandingTemplateCategorySkinPreset = {
  templateId: string;
  categoryId: CommerceCategoryId;
  theme: Pick<LandingTheme, "primary" | "accent" | "bgStyle" | "fontDisplay"> &
    Partial<Pick<LandingTheme, "defaultLocale">>;
  surfaces?: LandingThemeSurfacePack;
};

const VERTICAL_PRESETS: Record<CommerceCategoryId, CommerceVerticalPalette> = {
  "organic-food-grocery": PALETTE_ORGANIC,
  "electronics-gadgets": PALETTE_ELECTRONICS,
  fashion: PALETTE_FASHION,
  garments: PALETTE_GARMENTS,
};

/**
 * BD Organic Commerce Elite (BOCE) — organic / food / fresh F-commerce
 * reinterpretation per vertical.
 *
 * The flagship "organic" preset is the default mood (deep green chrome,
 * warm mango CTA, leafy cream surfaces). For other verticals we keep the
 * same VISUAL system (bright surfaces, dual-shadow CTA, dense mobile
 * rhythm) and re-color so a tenant who applies BOCE to electronics or
 * fashion still lands a coherent, premium, BD-conversion atmosphere.
 */
const BOCE_ORGANIC_VERTICAL: Record<CommerceCategoryId, CommerceVerticalPalette> = {
  "organic-food-grocery": {
    theme: {
      primary: "#14532D",
      accent: "#F97316",
      bgStyle: "light",
      fontDisplay: "sans",
    },
    surfaces: {
      bg: "#F4FBEF",
      surface: "#FFFFFF",
      surfaceAlt: "#E2F1D9",
      text: "#0E2A1A",
      muted: "#4F6B58",
      border: "#C8E0BD",
      cta: "#F97316",
      topbar: "#14532D",
      highlight: "#FFEDD5",
    },
  },
  "electronics-gadgets": {
    theme: {
      primary: "#0F172A",
      accent: "#22D3EE",
      bgStyle: "light",
      fontDisplay: "sans",
    },
    surfaces: {
      bg: "#F6F9FC",
      surface: "#FFFFFF",
      surfaceAlt: "#ECF3F8",
      text: "#0B1325",
      muted: "#475569",
      border: "#D4DEEA",
      cta: "#2563EB",
      topbar: "#0B0F1C",
      highlight: "#DEF3FA",
    },
  },
  fashion: {
    theme: {
      primary: "#1F2937",
      accent: "#D4A24A",
      bgStyle: "light",
      fontDisplay: "sans",
    },
    surfaces: {
      bg: "#FAF7F2",
      surface: "#FFFFFF",
      surfaceAlt: "#F2EDE2",
      text: "#161616",
      muted: "#5C554D",
      border: "#E2DBCB",
      cta: "#D4A24A",
      topbar: "#0F0F0F",
      highlight: "#F4ECDB",
    },
  },
  garments: {
    theme: {
      primary: "#BE185D",
      accent: "#F59E0B",
      bgStyle: "light",
      fontDisplay: "sans",
    },
    surfaces: {
      bg: "#FFF8FA",
      surface: "#FFFFFF",
      surfaceAlt: "#FFE8F0",
      text: "#27121C",
      muted: "#7C4D62",
      border: "#FBD0DE",
      cta: "#F43F5E",
      topbar: "#8C0F45",
      highlight: "#FFE0EA",
    },
  },
};

/**
 * BD Trusted Brand Story Commerce (TBS) — warm trust + human brand story.
 * Parchment/cream surfaces, serif display, green primary CTAs (amber = badges only).
 * Visually distinct from BOCE (mint leaf + mango conversion CTA + harvest urgency).
 */
const TBS_TRUST_STORY_VERTICAL: Record<CommerceCategoryId, CommerceVerticalPalette> = {
  "organic-food-grocery": {
    theme: {
      primary: "#166534",
      accent: "#B45309",
      bgStyle: "light",
      fontDisplay: "serif",
    },
    surfaces: {
      bg: "#FEFCE8",
      surface: "#FFFFFF",
      surfaceAlt: "#FFF7ED",
      text: "#1C1917",
      muted: "#57534E",
      border: "#E7E5E4",
      cta: "#166534",
      highlight: "#FFF7ED",
    },
  },
  "electronics-gadgets": {
    theme: {
      primary: "#1E3A5F",
      accent: "#0EA5E9",
      bgStyle: "light",
      fontDisplay: "serif",
    },
    surfaces: {
      bg: "#F8FAFC",
      surface: "#FFFFFF",
      surfaceAlt: "#F1F5F9",
      text: "#0F172A",
      muted: "#64748B",
      border: "#E2E8F0",
      cta: "#1E3A5F",
      highlight: "#E0F2FE",
    },
  },
  fashion: {
    theme: {
      primary: "#292524",
      accent: "#A16207",
      bgStyle: "light",
      fontDisplay: "serif",
    },
    surfaces: {
      bg: "#FAF7F2",
      surface: "#FFFFFF",
      surfaceAlt: "#FFF7ED",
      text: "#1C1917",
      muted: "#78716C",
      border: "#E7E5E4",
      cta: "#292524",
      highlight: "#F5F0E8",
    },
  },
  garments: {
    theme: {
      primary: "#9D174D",
      accent: "#DB2777",
      bgStyle: "light",
      fontDisplay: "serif",
    },
    surfaces: {
      bg: "#FFF7FA",
      surface: "#FFFFFF",
      surfaceAlt: "#FFF1F5",
      text: "#2B1220",
      muted: "#7C4D62",
      border: "#FBCFE8",
      cta: "#9D174D",
      highlight: "#FFE4EC",
    },
  },
};

/** Premium flagship — luxury reinterpretation per vertical (earthy / graphite / editorial / elevated street). */
const LBC_LUXURY_VERTICAL: Record<CommerceCategoryId, CommerceVerticalPalette> = {
  "organic-food-grocery": {
    theme: {
      primary: "#1a1814",
      accent: "#B8956B",
      bgStyle: "dark",
      fontDisplay: "serif",
    },
    surfaces: {
      bg: "#141210",
      surface: "#1e1b17",
      surfaceAlt: "#252018",
      text: "#F5F0E8",
      muted: "#9A9088",
      border: "#3D3830",
      cta: "#C9A962",
      topbar: "#0F0E0C",
      highlight: "#2A241C",
    },
  },
  "electronics-gadgets": {
    theme: {
      primary: "#0a0a0c",
      accent: "#9CA8B8",
      bgStyle: "dark",
      fontDisplay: "sans",
    },
    surfaces: {
      bg: "#08080a",
      surface: "#12141a",
      surfaceAlt: "#1a1d26",
      text: "#E8EAED",
      muted: "#7A8494",
      border: "#2A3038",
      cta: "#C0C8D4",
      topbar: "#060608",
      highlight: "#1E2430",
    },
  },
  fashion: {
    theme: {
      primary: "#111111",
      accent: "#C8A96B",
      bgStyle: "light",
      fontDisplay: "serif",
    },
    surfaces: {
      bg: "#F7F4EE",
      surface: "#FFFFFF",
      surfaceAlt: "#F0EBE3",
      text: "#161616",
      muted: "#5C554D",
      border: "#E0D5C8",
      cta: "#111111",
      topbar: "#181818",
      highlight: "#EDE6DC",
    },
  },
  garments: {
    theme: {
      primary: "#1a0f14",
      accent: "#E8B4BC",
      bgStyle: "dark",
      fontDisplay: "sans",
    },
    surfaces: {
      bg: "#120a0e",
      surface: "#1c1218",
      surfaceAlt: "#261820",
      text: "#FAF5F7",
      muted: "#A89098",
      border: "#3D2A34",
      cta: "#F0C4CC",
      topbar: "#0e080c",
      highlight: "#2E1A24",
    },
  },
};

const TEMPLATE_IDS = [
  "minimal-fast-commerce",
  "flash-deal-funnel",
  "story-led-trust-commerce",
  "structured-trust-commerce",
  "story-commerce-experience",
  "conversion-story-funnel",
  "luxury-brand-commerce",
  "bd-organic-commerce-elite",
  "bd-trusted-brand-story-commerce",
] as const;

const CATEGORY_IDS: CommerceCategoryId[] = [
  "organic-food-grocery",
  "electronics-gadgets",
  "fashion",
  "garments",
];

function storyLedFontForCategory(categoryId: CommerceCategoryId): LandingTheme["fontDisplay"] {
  if (categoryId === "organic-food-grocery" || categoryId === "fashion") return "serif";
  return "sans";
}

function sceFontForCategory(categoryId: CommerceCategoryId): LandingTheme["fontDisplay"] {
  if (categoryId === "organic-food-grocery" || categoryId === "fashion") return "serif";
  return "sans";
}

function csfFontForCategory(categoryId: CommerceCategoryId): LandingTheme["fontDisplay"] {
  if (categoryId === "organic-food-grocery" || categoryId === "fashion") return "serif";
  return "sans";
}

/** Conversion psychology surfaces — warmer trust for food/beauty, sharper for electronics. */
function csfConversionSurfaces(
  categoryId: CommerceCategoryId,
  base: LandingThemeSurfacePack,
): LandingThemeSurfacePack {
  switch (categoryId) {
    case "organic-food-grocery":
      return { ...base, bg: "#FBF8F3", surfaceAlt: "#F5EFE6", highlight: "#F0E6D8", cta: base.cta };
    case "electronics-gadgets":
      return { ...base, bg: "#F6F7FA", surfaceAlt: "#ECEEF2", highlight: "#E0E7FF" };
    case "fashion":
      return { ...base, bg: "#FAF7F2", border: "#E8DDD0", highlight: "#F3EBE0" };
    case "garments":
      return { ...base, bg: "#FDF8FA", highlight: "#FFE8F0" };
    default:
      return base;
  }
}

function scePremiumSurfaces(
  categoryId: CommerceCategoryId,
  base: LandingThemeSurfacePack,
): LandingThemeSurfacePack {
  switch (categoryId) {
    case "organic-food-grocery":
      return { ...base, bg: "#FAF6F0", surfaceAlt: "#F3EDE4", highlight: "#F0E8DC" };
    case "electronics-gadgets":
      return { ...base, bg: "#F4F5F7", surfaceAlt: "#E8EAED" };
    case "fashion":
      return { ...base, bg: "#FAF7F2", border: "#E8DDD0" };
    case "garments":
      return { ...base, bg: "#FDF8FA" };
    default:
      return base;
  }
}

function lbcFontForCategory(categoryId: CommerceCategoryId): LandingTheme["fontDisplay"] {
  if (categoryId === "organic-food-grocery" || categoryId === "fashion") return "serif";
  return "sans";
}

function presetFor(
  templateId: (typeof TEMPLATE_IDS)[number],
  categoryId: CommerceCategoryId,
): LandingTemplateCategorySkinPreset {
  if (templateId === "luxury-brand-commerce") {
    const lux = LBC_LUXURY_VERTICAL[categoryId];
    return {
      templateId,
      categoryId,
      theme: { ...lux.theme, fontDisplay: lbcFontForCategory(categoryId) },
      surfaces: lux.surfaces,
    };
  }
  if (templateId === "bd-organic-commerce-elite") {
    const p = BOCE_ORGANIC_VERTICAL[categoryId];
    return {
      templateId,
      categoryId,
      theme: { ...p.theme },
      surfaces: p.surfaces,
    };
  }
  if (templateId === "bd-trusted-brand-story-commerce") {
    const p = TBS_TRUST_STORY_VERTICAL[categoryId];
    return {
      templateId,
      categoryId,
      theme: { ...p.theme },
      surfaces: p.surfaces,
    };
  }
  const base = VERTICAL_PRESETS[categoryId];
  if (templateId === "story-commerce-experience") {
    return {
      templateId,
      categoryId,
      theme: { ...base.theme, fontDisplay: sceFontForCategory(categoryId) },
      surfaces: scePremiumSurfaces(categoryId, base.surfaces),
    };
  }
  if (templateId === "conversion-story-funnel") {
    return {
      templateId,
      categoryId,
      theme: { ...base.theme, fontDisplay: csfFontForCategory(categoryId) },
      surfaces: csfConversionSurfaces(categoryId, base.surfaces),
    };
  }
  const fontDisplay =
    templateId === "story-led-trust-commerce" ? storyLedFontForCategory(categoryId) : "sans";
  return {
    templateId,
    categoryId,
    theme: { ...base.theme, fontDisplay },
    surfaces: base.surfaces,
  };
}

/**
 * Curated (template × category) skins — same layouts, different commerce atmosphere.
 * All combinations must exist; unknown pairs fall back at merge time.
 */
const ALL_PRESETS: readonly LandingTemplateCategorySkinPreset[] = TEMPLATE_IDS.flatMap(
  (templateId) => CATEGORY_IDS.map((categoryId) => presetFor(templateId, categoryId)),
);

const PRESET_KEY = (templateId: string, categoryId: string) => `${templateId}::${categoryId}`;

const PRESETS_BY_KEY: Readonly<Record<string, LandingTemplateCategorySkinPreset>> = Object.freeze(
  Object.fromEntries(ALL_PRESETS.map((p) => [PRESET_KEY(p.templateId, p.categoryId), p])),
);

export function templateSupportsCategorySkins(templateId: string | null | undefined): boolean {
  return Boolean(templateId && CATEGORY_SKIN_TEMPLATE_IDS.has(templateId));
}

export function getCategorySkinPreset(
  templateId: string,
  categoryId: string,
): LandingTemplateCategorySkinPreset | undefined {
  return PRESETS_BY_KEY[PRESET_KEY(templateId.trim(), categoryId.trim())];
}

export function isCommerceCategoryId(value: string): value is CommerceCategoryId {
  return (
    value === "organic-food-grocery" ||
    value === "electronics-gadgets" ||
    value === "fashion" ||
    value === "garments"
  );
}

/** Lists category skins available for a template (same four verticals when supported). */
export function commerceCategorySkinsForTemplate(templateId: string): CommerceCategorySkinSummary[] {
  if (!templateSupportsCategorySkins(templateId)) return [];
  const cats: CommerceCategoryId[] = [
    "organic-food-grocery",
    "electronics-gadgets",
    "fashion",
    "garments",
  ];
  return cats.map((id) => {
    const preset = getCategorySkinPreset(templateId, id)!;
    const meta = CATEGORY_META[id];
    const bg = preset.surfaces?.bg ?? "#fafafa";
    return {
      ...meta,
      swatches: [preset.theme.primary!, preset.theme.accent!, bg] as const,
    };
  });
}

export function getDefaultCommerceCategorySkinId(): CommerceCategoryId {
  return "organic-food-grocery";
}

/**
 * Applies a curated category skin. Clears legacy `themeVariant` so
 * `landingThemeStyle` does not double-apply mood palettes.
 */
export function mergeTemplateThemeWithCategorySkin(
  baseTheme: LandingTheme,
  templateId: string,
  categoryId: string | null | undefined,
): LandingTheme {
  if (!templateSupportsCategorySkins(templateId)) {
    return { ...baseTheme };
  }
  const cid =
    typeof categoryId === "string" && categoryId.trim() && isCommerceCategoryId(categoryId.trim())
      ? categoryId.trim()
      : getDefaultCommerceCategorySkinId();
  const preset = getCategorySkinPreset(templateId, cid);
  if (!preset) {
    return { ...baseTheme };
  }
  return {
    ...baseTheme,
    ...preset.theme,
    commerceCategorySkin: cid,
    themeVariant: undefined,
  };
}
