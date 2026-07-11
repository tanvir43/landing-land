import type { LandingBlock } from "@/lib/landing-blocks";
import {
  defaultCheckoutBlockForLocale,
  getTemplateById,
  type LandingLocale,
} from "@/lib/landing-templates";

/**
 * Deep-enough copy of a template block, reusing the caller-provided `id` so
 * the translated page keeps the same block identity as before.
 */
export function cloneTemplateBlockWithId(
  source: LandingBlock,
  id: string,
): LandingBlock {
  switch (source.type) {
    case "hero":
      return { ...source, id };
    case "feature-grid":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "package-grid":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "section-nav":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "image-text":
      return {
        ...source,
        id,
        ...("items" in source && source.items
          ? { items: source.items.map((it) => ({ ...it })) }
          : {}),
      };
    case "video":
      return { ...source, id };
    case "bullet-list":
      return { ...source, id, items: [...source.items] };
    case "usecases":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "testimonials":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "faq":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "cta":
      return { ...source, id };
    case "checkout":
      return { ...source, id };
    case "logo-strip":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "metrics":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "integrations":
      return {
        ...source,
        id,
        ...(source.categories ? { categories: [...source.categories] } : {}),
        items: source.items.map((it) => ({ ...it })),
      };
    case "comparison":
      return {
        ...source,
        id,
        columns: source.columns.map((c) => ({ ...c })),
        rows: source.rows.map((r) => ({ ...r, values: [...r.values] })),
      };
    case "product-price":
      return { ...source, id };
  }
}

/**
 * Swap template-seeded block copy to the target locale by matching `sourceKey`.
 * Blocks without a counterpart pass through unchanged.
 */
export function translateBlocksToLocale(
  currentBlocks: LandingBlock[],
  templateId: string,
  locale: LandingLocale,
): LandingBlock[] {
  const template = getTemplateById(templateId);
  if (!template) return currentBlocks;

  const targetBlockset = template.blocksByLocale[locale] ?? [];
  const targetBySourceKey = new Map<string, LandingBlock>();
  for (const tb of targetBlockset) {
    if (tb.sourceKey && !targetBySourceKey.has(tb.sourceKey)) {
      targetBySourceKey.set(tb.sourceKey, tb);
    }
  }
  if (!targetBySourceKey.has("checkout")) {
    targetBySourceKey.set("checkout", defaultCheckoutBlockForLocale(locale));
  }

  return currentBlocks.map((b) => {
    if (!b.sourceKey) return b;
    const match = targetBySourceKey.get(b.sourceKey);
    if (!match) return b;
    if (match.type !== b.type) return b;
    return cloneTemplateBlockWithId(match, b.id);
  });
}
