import type { LandingTheme } from "@/lib/landing-blocks";
import type { LandingThemeSurfacePack } from "@/lib/landing-theme-variants";

/** Template families that support curated category skins (R1 / R2 / R3). */
export const CATEGORY_SKIN_TEMPLATE_IDS = new Set<string>([
  "minimal-fast-commerce",
  "flash-deal-funnel",
  "story-led-trust-commerce",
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

const TEMPLATE_IDS = [
  "minimal-fast-commerce",
  "flash-deal-funnel",
  "story-led-trust-commerce",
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

function presetFor(
  templateId: (typeof TEMPLATE_IDS)[number],
  categoryId: CommerceCategoryId,
): LandingTemplateCategorySkinPreset {
  const base = VERTICAL_PRESETS[categoryId];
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
