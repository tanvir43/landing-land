import type { LandingTheme } from "@/lib/landing-blocks";
import type { LandingThemeSurfacePack } from "@/lib/landing-theme-variants";

/** MVP ships `kids-book` only; extend this union as additional skins land. */
export type EducationalSkinId = "kids-book";

export type EducationalSkinSummary = {
  id: EducationalSkinId;
  label: string;
  labelBn: string;
  mood: string;
  /** Primary, accent, page bg preview */
  swatches: readonly [string, string, string];
};

export type EducationalSkinPreset = {
  skinId: EducationalSkinId;
  theme: Pick<LandingTheme, "primary" | "accent" | "bgStyle" | "fontDisplay"> &
    Partial<Pick<LandingTheme, "defaultLocale">>;
  surfaces: LandingThemeSurfacePack;
};
