import { ALL_TEMPLATES } from "@/lib/landing-templates";

/**
 * Step-funnel templates store copy in `funnelConfig`, not block fields — they
 * only get preview chrome today, not full section inline editing.
 */
export const PARTIAL_INLINE_EDITOR_TEMPLATE_IDS = new Set<string>([
  "bd-taal-patali-funnel",
  "bd-maslamas-loitta-shop-funnel",
]);

/** Built-in templates with full inline section editing (text, image, arrays). */
export const FULL_INLINE_EDITOR_TEMPLATE_IDS: ReadonlySet<string> = new Set(
  ALL_TEMPLATES.filter((t) => !PARTIAL_INLINE_EDITOR_TEMPLATE_IDS.has(t.id)).map((t) => t.id),
);

export function templateHasFullInlineEditor(templateId: string): boolean {
  return FULL_INLINE_EDITOR_TEMPLATE_IDS.has(templateId);
}
