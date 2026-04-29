import type { LandingBlock } from "@/lib/landing-blocks";
import type { LandingLocale } from "./types";

const PLACEHOLDER_ID = "__preset_checkout__";

/**
 * Default checkout block copy when a template catalog omits `checkout`.
 * `id` is a placeholder — callers must replace it (e.g. `cloneTemplateBlocks`).
 */
export function defaultCheckoutBlockForLocale(locale: LandingLocale): LandingBlock {
  if (locale === "bn") {
    return {
      id: PLACEHOLDER_ID,
      type: "checkout",
      sourceKey: "checkout",
      heading: "অর্ডার করুন",
      layout: "inline",
    };
  }
  return {
    id: PLACEHOLDER_ID,
    type: "checkout",
    sourceKey: "checkout",
    heading: "Place your order",
    layout: "inline",
  };
}
