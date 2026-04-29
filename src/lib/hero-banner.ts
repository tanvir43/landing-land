import type { HeroOverlayStrength } from "@/lib/landing-blocks";

const OVERLAY_GRADIENT: Record<HeroOverlayStrength, string> = {
  strong: "bg-gradient-to-r from-emerald-950/90 via-emerald-900/75 to-emerald-900/40",
  medium: "bg-gradient-to-r from-emerald-950/65 via-emerald-900/45 to-emerald-900/20",
  light: "bg-gradient-to-r from-neutral-950/50 via-neutral-900/28 to-transparent",
};

/** Default when `overlay` is omitted (existing pages). */
export function heroBannerOverlayClass(overlay?: HeroOverlayStrength): string {
  return OVERLAY_GRADIENT[overlay ?? "medium"];
}
