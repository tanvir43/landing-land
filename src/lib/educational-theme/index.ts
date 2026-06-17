import type { EducationalSkinId, EducationalSkinPreset } from "@/lib/educational-theme/types";
import { KIDS_BOOK_SKIN } from "@/lib/educational-theme/skins/kids-book";

export const EDUCATIONAL_BOOK_COMMERCE_TEMPLATE_ID = "educational-book-commerce";

const SKINS_BY_ID: Readonly<Record<EducationalSkinId, EducationalSkinPreset>> = Object.freeze({
  "kids-book": KIDS_BOOK_SKIN,
});

export function templateSupportsEducationalSkins(templateId: string | null | undefined): boolean {
  return templateId?.trim() === EDUCATIONAL_BOOK_COMMERCE_TEMPLATE_ID;
}

export function isEducationalSkinId(value: string): value is EducationalSkinId {
  return value === "kids-book";
}

export function getDefaultEducationalSkinId(): EducationalSkinId {
  return "kids-book";
}

/**
 * Resolve a curated educational skin preset. Returns `undefined` for unknown ids
 * so `landingThemeStyle` can fall back to legacy defaults safely.
 */
export function resolveEducationalSkin(
  skinId: string | null | undefined,
): EducationalSkinPreset | undefined {
  if (typeof skinId !== "string") return undefined;
  const id = skinId.trim();
  if (!isEducationalSkinId(id)) return undefined;
  return SKINS_BY_ID[id];
}

export function getEducationalSkinPreset(
  templateId: string,
  skinId: string,
): EducationalSkinPreset | undefined {
  if (!templateSupportsEducationalSkins(templateId)) return undefined;
  return resolveEducationalSkin(skinId);
}

export type { EducationalSkinId, EducationalSkinPreset, EducationalSkinSummary } from "@/lib/educational-theme/types";
export { KIDS_BOOK_SKIN } from "@/lib/educational-theme/skins/kids-book";
