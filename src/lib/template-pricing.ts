import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";

/**
 * Pricing for a single landing-page template, set by a super admin in
 * Settings → "Template pricing". Persisted on `SiteSettings.templatePricing`
 * as a map keyed by template id, with optional per-plan defaults under `$plan:*` keys.
 */
export type TemplatePrice = {
  /** Selling price in BDT (whole taka). */
  price: number;
  /** Optional strike-through / original price for a "was X" badge. */
  compareAtPrice?: number | null;
};

/** Per-template override — `forPlan` records which catalog plan it belongs to. */
export type TemplatePriceOverride = TemplatePrice & {
  forPlan?: LandingTemplateProductPlan;
};

/** Resolved map: template id → its price entry. Templates with no price are omitted. */
export type TemplatePricingMap = Record<string, TemplatePriceOverride>;

export type TemplatePlanPricingMap = Partial<
  Record<LandingTemplateProductPlan, TemplatePrice>
>;

const PLAN_PRICING_PREFIX = "$plan:";
const PLANS = new Set<LandingTemplateProductPlan>(["regular", "standard", "premium"]);

export const TEMPLATE_PLAN_PRICING_KEYS: Record<LandingTemplateProductPlan, string> = {
  regular: `${PLAN_PRICING_PREFIX}regular`,
  standard: `${PLAN_PRICING_PREFIX}standard`,
  premium: `${PLAN_PRICING_PREFIX}premium`,
};

function toNonNegativeNumber(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n);
}

function normalizePriceEntry(src: Record<string, unknown>): TemplatePrice | null {
  const price = toNonNegativeNumber(src.price);
  if (price === null || price === 0) return null;
  const compareAtRaw = toNonNegativeNumber(src.compareAtPrice);
  return {
    price,
    compareAtPrice: compareAtRaw !== null && compareAtRaw > price ? compareAtRaw : null,
  };
}

function normalizeOverrideEntry(src: Record<string, unknown>): TemplatePriceOverride | null {
  const base = normalizePriceEntry(src);
  if (!base) return null;
  const forPlan = src.forPlan;
  if (typeof forPlan === "string" && PLANS.has(forPlan as LandingTemplateProductPlan)) {
    return { ...base, forPlan: forPlan as LandingTemplateProductPlan };
  }
  return base;
}

export function isTemplatePlanPricingKey(id: string): boolean {
  return id.startsWith(PLAN_PRICING_PREFIX);
}

/**
 * Splits the raw `SiteSettings.templatePricing` JSON into per-template overrides
 * and per-plan catalog defaults (`$plan:regular`, etc.).
 */
export function splitTemplatePricingStorage(raw: unknown): {
  overrides: TemplatePricingMap;
  planDefaults: TemplatePlanPricingMap;
} {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { overrides: {}, planDefaults: {} };
  }

  const overrides: TemplatePricingMap = {};
  const planDefaults: TemplatePlanPricingMap = {};

  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!id || !value || typeof value !== "object") continue;

    if (id === TEMPLATE_PLAN_PRICING_KEYS.regular) {
      const entry = normalizePriceEntry(value as Record<string, unknown>);
      if (entry) planDefaults.regular = entry;
      continue;
    }
    if (id === TEMPLATE_PLAN_PRICING_KEYS.standard) {
      const entry = normalizePriceEntry(value as Record<string, unknown>);
      if (entry) planDefaults.standard = entry;
      continue;
    }
    if (id === TEMPLATE_PLAN_PRICING_KEYS.premium) {
      const entry = normalizePriceEntry(value as Record<string, unknown>);
      if (entry) planDefaults.premium = entry;
      continue;
    }
    if (isTemplatePlanPricingKey(id)) continue;

    const entry = normalizeOverrideEntry(value as Record<string, unknown>);
    if (entry) overrides[id] = entry;
  }

  return { overrides, planDefaults };
}

export function parseTemplatePlanPricing(raw: unknown): TemplatePlanPricingMap {
  return splitTemplatePricingStorage(raw).planDefaults;
}

/**
 * Per-template overrides only (excludes `$plan:*` default keys).
 */
export function parseTemplatePricingOverrides(raw: unknown): TemplatePricingMap {
  return splitTemplatePricingStorage(raw).overrides;
}

/**
 * @deprecated Prefer `splitTemplatePricingStorage` + `resolveTemplateCatalogPrice`.
 */
export function parseTemplatePricing(raw: unknown): TemplatePricingMap {
  return parseTemplatePricingOverrides(raw);
}

export function pricesMatch(a?: TemplatePrice | null, b?: TemplatePrice | null): boolean {
  if (!a || !b) return false;
  return a.price === b.price && (a.compareAtPrice ?? null) === (b.compareAtPrice ?? null);
}

/** True when a stored override should not apply to the template's current catalog plan. */
export function isStaleTemplatePriceOverride(
  override: TemplatePriceOverride,
  plan: LandingTemplateProductPlan | null,
  planDefaults: TemplatePlanPricingMap,
): boolean {
  if (!plan) return false;
  const planDefault = planDefaults[plan];

  if (override.forPlan && override.forPlan !== plan) return true;

  // Legacy overrides saved before plan migration (no forPlan tag).
  if (!override.forPlan && planDefault && !pricesMatch(override, planDefault)) return true;

  return false;
}

export function resolveTemplateCatalogPrice(
  templateId: string,
  plan: LandingTemplateProductPlan | null,
  overrides: TemplatePricingMap,
  planDefaults: TemplatePlanPricingMap,
): TemplatePrice | null {
  const planDefault = plan ? planDefaults[plan] : null;
  const override = overrides[templateId];

  if (override) {
    if (isStaleTemplatePriceOverride(override, plan, planDefaults)) {
      return planDefault ?? null;
    }
    if (planDefault && pricesMatch(override, planDefault)) {
      return planDefault;
    }
    return override;
  }

  return planDefault ?? null;
}

/** Removes overrides that no longer match each template's current catalog plan. */
export function purgeStaleTemplatePricingOverrides(
  overrides: TemplatePricingMap,
  planDefaults: TemplatePlanPricingMap,
  templatePlans: Record<string, LandingTemplateProductPlan | null>,
): TemplatePricingMap {
  const out: TemplatePricingMap = {};
  for (const [id, entry] of Object.entries(overrides)) {
    const plan = templatePlans[id] ?? null;
    if (isStaleTemplatePriceOverride(entry, plan, planDefaults)) continue;
    out[id] = entry;
  }
  return out;
}

export function serializeTemplatePricingStorage(
  overrides: TemplatePricingMap,
  planDefaults: TemplatePlanPricingMap,
): Record<string, { price: number; compareAtPrice: number | null; forPlan?: LandingTemplateProductPlan }> {
  const out: Record<
    string,
    { price: number; compareAtPrice: number | null; forPlan?: LandingTemplateProductPlan }
  > = {};

  for (const plan of ["regular", "standard", "premium"] as const) {
    const entry = planDefaults[plan];
    if (!entry) continue;
    out[TEMPLATE_PLAN_PRICING_KEYS[plan]] = {
      price: entry.price,
      compareAtPrice: entry.compareAtPrice ?? null,
    };
  }

  for (const [id, entry] of Object.entries(overrides)) {
    if (!id || isTemplatePlanPricingKey(id)) continue;
    out[id] = {
      price: entry.price,
      compareAtPrice: entry.compareAtPrice ?? null,
      ...(entry.forPlan ? { forPlan: entry.forPlan } : {}),
    };
  }

  return out;
}

/**
 * Normalizes an incoming pricing payload (from the settings form) for storage.
 */
export function normalizeTemplatePricing(
  raw: unknown,
): {
  value: Record<
    string,
    { price: number; compareAtPrice: number | null; forPlan?: LandingTemplateProductPlan }
  >;
} | { error: string } {
  if (raw == null) return { value: {} };
  if (typeof raw !== "object" || Array.isArray(raw)) {
    return { error: "templatePricing must be an object keyed by template id." };
  }

  const overrides: TemplatePricingMap = {};
  const planDefaults: TemplatePlanPricingMap = {};

  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!id || value == null) continue;
    if (typeof value !== "object" || Array.isArray(value)) {
      return { error: `Pricing for "${id}" must be an object.` };
    }
    const src = value as Record<string, unknown>;

    if (id === TEMPLATE_PLAN_PRICING_KEYS.regular) {
      const entry = normalizePriceEntry(src);
      if (entry) planDefaults.regular = entry;
      continue;
    }
    if (id === TEMPLATE_PLAN_PRICING_KEYS.standard) {
      const entry = normalizePriceEntry(src);
      if (entry) planDefaults.standard = entry;
      continue;
    }
    if (id === TEMPLATE_PLAN_PRICING_KEYS.premium) {
      const entry = normalizePriceEntry(src);
      if (entry) planDefaults.premium = entry;
      continue;
    }
    if (isTemplatePlanPricingKey(id)) continue;

    const entry = normalizeOverrideEntry(src);
    if (entry) overrides[id] = entry;
  }

  return { value: serializeTemplatePricingStorage(overrides, planDefaults) };
}

/** Formats a BDT price for display, e.g. `1200` → `৳ 1,200`. */
export function formatBdtPrice(amount: number): string {
  return `৳ ${amount.toLocaleString("en-US")}`;
}
