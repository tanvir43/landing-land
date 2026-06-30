/**
 * Pricing for a single landing-page template, set by a super admin in
 * Settings → "Template pricing". Persisted on `SiteSettings.templatePricing`
 * as a map keyed by template id.
 */
export type TemplatePrice = {
  /** Selling price in BDT (whole taka). */
  price: number;
  /** Optional strike-through / original price for a "was X" badge. */
  compareAtPrice?: number | null;
};

/** Resolved map: template id → its price entry. Templates with no price are omitted. */
export type TemplatePricingMap = Record<string, TemplatePrice>;

function toNonNegativeNumber(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n);
}

/**
 * Parses the raw `SiteSettings.templatePricing` JSON into a clean map.
 * Skips malformed entries and entries without a usable `price`.
 */
export function parseTemplatePricing(raw: unknown): TemplatePricingMap {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: TemplatePricingMap = {};
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!id || !value || typeof value !== "object") continue;
    const src = value as Record<string, unknown>;
    const price = toNonNegativeNumber(src.price);
    if (price === null) continue;
    const compareAtRaw = toNonNegativeNumber(src.compareAtPrice);
    out[id] = {
      price,
      compareAtPrice: compareAtRaw !== null && compareAtRaw > price ? compareAtRaw : null,
    };
  }
  return out;
}

/**
 * Normalizes an incoming pricing payload (from the settings form) for storage.
 * Returns a plain object ready to persist as JSON, or an error string.
 */
export function normalizeTemplatePricing(
  raw: unknown,
): { value: TemplatePricingMap } | { error: string } {
  if (raw == null) return { value: {} };
  if (typeof raw !== "object" || Array.isArray(raw)) {
    return { error: "templatePricing must be an object keyed by template id." };
  }
  const out: TemplatePricingMap = {};
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!id) continue;
    if (value == null) continue;
    if (typeof value !== "object" || Array.isArray(value)) {
      return { error: `Pricing for "${id}" must be an object.` };
    }
    const src = value as Record<string, unknown>;
    const price = toNonNegativeNumber(src.price);
    // An empty/zero price means "no price set" — drop the entry entirely.
    if (price === null || price === 0) continue;
    const compareAtRaw = toNonNegativeNumber(src.compareAtPrice);
    out[id] = {
      price,
      compareAtPrice: compareAtRaw !== null && compareAtRaw > price ? compareAtRaw : null,
    };
  }
  return { value: out };
}

/** Formats a BDT price for display, e.g. `1200` → `৳ 1,200`. */
export function formatBdtPrice(amount: number): string {
  return `৳ ${amount.toLocaleString("en-US")}`;
}
