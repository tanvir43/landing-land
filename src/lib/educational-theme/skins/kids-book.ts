import type { EducationalSkinPreset } from "@/lib/educational-theme/types";

/**
 * Kids Book — playful coral accent on warm cream surfaces.
 * PRD tokens: accent `#FF6B6B`, surface tint `#FFF8F0`.
 */
export const KIDS_BOOK_SKIN: EducationalSkinPreset = {
  skinId: "kids-book",
  theme: {
    primary: "#E85555",
    accent: "#FF6B6B",
    bgStyle: "light",
    fontDisplay: "sans",
    defaultLocale: "bn",
  },
  surfaces: {
    bg: "#FFF8F0",
    surface: "#FFFFFF",
    surfaceAlt: "#FFF0E8",
    text: "#2D1F1A",
    muted: "#6B5A52",
    border: "#F5DED4",
    cta: "#FF6B6B",
    topbar: "#E85555",
    highlight: "#FFE8E0",
  },
};
