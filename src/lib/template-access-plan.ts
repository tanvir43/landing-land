import type { LandingTemplate, LandingTemplateCategory, LandingTemplateTier } from "@/lib/landing-templates/types";

/** How to treat catalog tier when resolving access. `hidden` removes the theme from the catalog for that tenant. */
export type TemplateAccessOverrideMode = "catalog" | "force_free" | "force_premium" | "hidden";

/** Category + template rows only (used as base, per-plan fragment, or tenant fragment). */
export type TemplateAccessPlanFragment = {
  categories?: Partial<Record<LandingTemplateCategory, TemplateAccessOverrideMode>>;
  templates?: Record<string, TemplateAccessOverrideMode>;
};

/** Platform JSON may include `plans` keyed by `Tenant.plan` (e.g. free / premium). */
export type TemplateAccessOverrides = TemplateAccessPlanFragment & {
  plans?: Record<string, TemplateAccessPlanFragment>;
};

const VALID_MODES: readonly TemplateAccessOverrideMode[] = [
  "catalog",
  "force_free",
  "force_premium",
  "hidden",
];

function isRecord(v: unknown): v is Record<string, unknown> {
  return v != null && typeof v === "object" && !Array.isArray(v);
}

function parseMode(v: unknown): TemplateAccessOverrideMode | undefined {
  if (typeof v !== "string") return undefined;
  return VALID_MODES.includes(v as TemplateAccessOverrideMode)
    ? (v as TemplateAccessOverrideMode)
    : undefined;
}

function parseFragment(raw: unknown): TemplateAccessPlanFragment {
  if (!isRecord(raw)) return {};
  const out: TemplateAccessPlanFragment = {};

  const catRaw = raw.categories;
  if (isRecord(catRaw)) {
    const categories: Partial<Record<LandingTemplateCategory, TemplateAccessOverrideMode>> = {};
    for (const [k, v] of Object.entries(catRaw)) {
      const m = parseMode(v);
      if (m) categories[k as LandingTemplateCategory] = m;
    }
    if (Object.keys(categories).length > 0) out.categories = categories;
  }

  const tplRaw = raw.templates;
  if (isRecord(tplRaw)) {
    const templates: Record<string, TemplateAccessOverrideMode> = {};
    for (const [k, v] of Object.entries(tplRaw)) {
      const id = typeof k === "string" ? k.trim() : "";
      if (!id) continue;
      const m = parseMode(v);
      if (m) templates[id] = m;
    }
    if (Object.keys(templates).length > 0) out.templates = templates;
  }

  return out;
}

/** Parse platform `SiteSettings.templateAccessPlan` or tenant `settings.templateAccess`. */
export function parseTemplateAccessOverrides(raw: unknown): TemplateAccessOverrides {
  if (!isRecord(raw)) return {};
  const base = parseFragment(raw);
  const out: TemplateAccessOverrides = { ...base };

  const plansRaw = raw.plans;
  if (isRecord(plansRaw)) {
    const plans: Record<string, TemplateAccessPlanFragment> = {};
    for (const [planKey, fragRaw] of Object.entries(plansRaw)) {
      const key = typeof planKey === "string" ? planKey.trim() : "";
      if (!key) continue;
      const frag = parseFragment(fragRaw);
      if (frag.categories || frag.templates) plans[key] = frag;
    }
    if (Object.keys(plans).length > 0) out.plans = plans;
  }

  return out;
}

/** Tenant settings: only categories + templates (never `plans`). */
export function extractTenantTemplateAccess(settings: unknown): TemplateAccessOverrides {
  if (!isRecord(settings)) return {};
  const full = parseTemplateAccessOverrides(settings.templateAccess);
  const out: TemplateAccessOverrides = {};
  if (full.categories) out.categories = full.categories;
  if (full.templates) out.templates = full.templates;
  return out;
}

const VALID_CATEGORY_KEYS = new Set<string>([
  "funnel-offer",
  "store-campaign",
  "story-faq",
  "bd-dtc-sectioned",
  "bd-funnel-step",
  "classic-gallery",
]);

function validateFragmentKeys(
  fragment: TemplateAccessPlanFragment,
  validTemplateIds: ReadonlySet<string>,
): { ok: true } | { ok: false; error: string } {
  if (fragment.categories) {
    for (const k of Object.keys(fragment.categories)) {
      if (!VALID_CATEGORY_KEYS.has(k)) {
        return { ok: false, error: `Unknown template category: ${k}` };
      }
    }
  }
  if (fragment.templates) {
    for (const id of Object.keys(fragment.templates)) {
      if (!validTemplateIds.has(id)) {
        return { ok: false, error: `Unknown template id: ${id}` };
      }
    }
  }
  return { ok: true };
}

export type ValidateTemplateAccessOptions = {
  /** When false, rejects stored `plans` (tenant overrides). Default true. */
  allowPlans?: boolean;
};

/**
 * Strips unknown category keys and template ids so DB JSON stays aligned with the catalog.
 */
export function validateTemplateAccessOverrides(
  o: TemplateAccessOverrides,
  validTemplateIds: ReadonlySet<string>,
  options?: ValidateTemplateAccessOptions,
): { ok: true; normalized: TemplateAccessOverrides } | { ok: false; error: string } {
  const allowPlans = options?.allowPlans !== false;

  const baseCheck = validateFragmentKeys(o, validTemplateIds);
  if (!baseCheck.ok) return baseCheck;

  if (o.plans && Object.keys(o.plans).length > 0 && !allowPlans) {
    return { ok: false, error: "plans are only allowed on the platform template access plan" };
  }

  if (o.plans) {
    const normalizedPlans: Record<string, TemplateAccessPlanFragment> = {};
    for (const [planKey, frag] of Object.entries(o.plans)) {
      const key = planKey.trim();
      if (!key) continue;
      const c = validateFragmentKeys(frag, validTemplateIds);
      if (!c.ok) return c;
      if (frag.categories || frag.templates) normalizedPlans[key] = frag;
    }
    const next: TemplateAccessOverrides = {};
    if (o.categories && Object.keys(o.categories).length > 0) next.categories = o.categories;
    if (o.templates && Object.keys(o.templates).length > 0) next.templates = o.templates;
    if (Object.keys(normalizedPlans).length > 0) next.plans = normalizedPlans;
    return { ok: true, normalized: normalizeOverrides(next) };
  }

  return { ok: true, normalized: normalizeOverrides(o) };
}

function normalizeOverrides(o: TemplateAccessOverrides): TemplateAccessOverrides {
  const out: TemplateAccessOverrides = {};
  if (o.categories && Object.keys(o.categories).length > 0) out.categories = { ...o.categories };
  if (o.templates && Object.keys(o.templates).length > 0) out.templates = { ...o.templates };
  if (o.plans && Object.keys(o.plans).length > 0) out.plans = { ...o.plans };
  return out;
}

function serializeFragment(fragment: TemplateAccessPlanFragment): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (fragment.categories && Object.keys(fragment.categories).length > 0) {
    out.categories = { ...fragment.categories };
  }
  if (fragment.templates && Object.keys(fragment.templates).length > 0) {
    out.templates = { ...fragment.templates };
  }
  return out;
}

/** Persistable JSON fragment (omit empty sections). */
export function serializeTemplateAccessOverrides(o: TemplateAccessOverrides): Record<string, unknown> {
  const out = serializeFragment(o);
  if (o.plans && Object.keys(o.plans).length > 0) {
    const plansJson: Record<string, unknown> = {};
    for (const [k, frag] of Object.entries(o.plans)) {
      const fragJson = serializeFragment(frag);
      if (Object.keys(fragJson).length > 0) plansJson[k] = fragJson;
    }
    if (Object.keys(plansJson).length > 0) out.plans = plansJson;
  }
  return out;
}

function collectOverrideModes(
  template: LandingTemplate,
  tenantOverrides: TemplateAccessOverrides | undefined,
  platformPlanFragment: TemplateAccessPlanFragment | undefined,
  platformBase: TemplateAccessPlanFragment,
): TemplateAccessOverrideMode[] {
  const tid = template.id;
  const cat = template.category;
  const tenant = tenantOverrides ?? {};
  return [
    tenant.templates?.[tid] ?? "catalog",
    tenant.categories?.[cat] ?? "catalog",
    platformPlanFragment?.templates?.[tid] ?? "catalog",
    platformPlanFragment?.categories?.[cat] ?? "catalog",
    platformBase.templates?.[tid] ?? "catalog",
    platformBase.categories?.[cat] ?? "catalog",
  ];
}

export type ResolvedTemplateAccess = {
  hidden: boolean;
  effectiveTier: LandingTemplateTier;
};

/**
 * Effective access for gating + catalog filtering.
 * - `hidden` if any layer (tenant → plan → platform base) sets `hidden`.
 * - Otherwise first `force_free` / `force_premium` in that order wins for tier; else catalog tier.
 */
export function resolveTemplateAccess(
  template: LandingTemplate,
  tenantPlan: string | null | undefined,
  tenantOverrides: TemplateAccessOverrides | undefined,
  platformOverrides: TemplateAccessOverrides | undefined,
): ResolvedTemplateAccess {
  const platform = platformOverrides ?? {};
  const planKey = (tenantPlan ?? "").trim();
  const platformPlanFragment =
    planKey && platform.plans?.[planKey] ? platform.plans[planKey] : undefined;
  const platformBase: TemplateAccessPlanFragment = {
    categories: platform.categories,
    templates: platform.templates,
  };

  const modes = collectOverrideModes(template, tenantOverrides, platformPlanFragment, platformBase);

  if (modes.some((m) => m === "hidden")) {
    return { hidden: true, effectiveTier: template.tier };
  }

  for (const m of modes) {
    if (m === "force_free") return { hidden: false, effectiveTier: "free" };
    if (m === "force_premium") return { hidden: false, effectiveTier: "premium" };
  }

  return { hidden: false, effectiveTier: template.tier };
}

/** @deprecated Prefer resolveTemplateAccess — kept for narrow tier-only call sites. */
export function resolveEffectiveTemplateTier(
  template: LandingTemplate,
  tenantPlan: string | null | undefined,
  tenantOverrides: TemplateAccessOverrides | undefined,
  platformOverrides: TemplateAccessOverrides | undefined,
): LandingTemplateTier {
  return resolveTemplateAccess(template, tenantPlan, tenantOverrides, platformOverrides).effectiveTier;
}
