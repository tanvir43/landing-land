import type { LandingThemeLocale } from "@/lib/landing-blocks";

/** True only in editor mobile preview (360px frame) — live pages use CSS breakpoints. */
export function stcPreferCompactLayout(previewViewport?: "mobile" | "desktop"): boolean {
  return previewViewport === "mobile";
}

const BN_INDEX = ["০১", "০২", "০৩", "০৪", "০৫", "০৬", "০৭", "০৮", "০৯", "১০"];

/** Commercial section index (০১ / 01) — not story-chapter prose. */
export function stcCommercialIndex(locale: LandingThemeLocale, index: number): string {
  if (locale === "bn") return BN_INDEX[index] ?? String(index + 1);
  return String(index + 1).padStart(2, "0");
}

export function stcProofSectionEyebrow(locale: LandingThemeLocale): string {
  return locale === "bn" ? "প্রমাণ" : "Proof";
}

/** Split package `body` into spec lines (·, •, or newlines). */
export function stcSpecLines(body: string): string[] {
  const trimmed = body.trim();
  if (!trimmed) return [];
  if (trimmed.includes("\n")) {
    return trimmed
      .split(/\n+/)
      .map((s) => s.replace(/^[•\-]\s*/, "").trim())
      .filter(Boolean);
  }
  if (/[·•]/.test(trimmed)) {
    return trimmed
      .split(/\s*[·•]\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [trimmed];
}
