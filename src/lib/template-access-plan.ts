import type { LandingTemplate, LandingTemplateCategory, LandingTemplateTier } from "@/lib/landing-templates/types";

/** How to treat catalog tier when resolving access. */
export type TemplateAccessOverrideMode = "catalog" | "force_free" | "force_premium";

export type TemplateAccessOverrides = {
  categories?: Partial<Record<LandingTemplateCategory, TemplateAccessOverrideMode>>;
  templates?: Record<string, TemplateAccessOverrideMode>;
};

const VALID_MODES: readonly TemplateAccessOverrideMode[] = [
  "catalog",
  "force_free",
  "force_premium",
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

/** Parse platform `SiteSettings.templateAccessPlan` or tenant `settings.templateAccess`. */
export function parseTemplateAccessOverrides(raw: unknown): TemplateAccessOverrides {
  if (!isRecord(raw)) return {};
  const out: TemplateAccessOverrides = {};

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

export function extractTenantTemplateAccess(settings: unknown): TemplateAccessOverrides {
  if (!isRecord(settings)) return {};
  return parseTemplateAccessOverrides(settings.templateAccess);
}

const VALID_CATEGORY_KEYS = new Set<string>([
  "funnel-offer",
  "store-campaign",
  "story-faq",
  "bd-dtc-sectioned",
  "bd-funnel-step",
  "classic-gallery",
]);

/**
 * Strips unknown category keys and template ids so DB JSON stays aligned with the catalog.
 */
export function validateTemplateAccessOverrides(
  o: TemplateAccessOverrides,
  validTemplateIds: ReadonlySet<string>,
): { ok: true; normalized: TemplateAccessOverrides } | { ok: false; error: string } {
  if (o.categories) {
    for (const k of Object.keys(o.categories)) {
      if (!VALID_CATEGORY_KEYS.has(k)) {
        return { ok: false, error: `Unknown template category: ${k}` };
      }
    }
  }
  if (o.templates) {
    for (const id of Object.keys(o.templates)) {
      if (!validTemplateIds.has(id)) {
        return { ok: false, error: `Unknown template id: ${id}` };
      }
    }
  }
  return { ok: true, normalized: o };
}

/** Persistable JSON fragment (omit empty sections). */
export function serializeTemplateAccessOverrides(o: TemplateAccessOverrides): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (o.categories && Object.keys(o.categories).length > 0) {
    out.categories = { ...o.categories };
  }
  if (o.templates && Object.keys(o.templates).length > 0) {
    out.templates = { ...o.templates };
  }
  return out;
}

/**
 * Effective tier for gating: first non-catalog override wins (tenant template,
 * tenant category, platform template, platform category), else catalog tier.
 */
export function resolveEffectiveTemplateTier(
  template: LandingTemplate,
  tenantOverrides: TemplateAccessOverrides | undefined,
  platformOverrides: TemplateAccessOverrides | undefined,
): LandingTemplateTier {
  const cat = template.category;
  const tid = template.id;
  const chain: TemplateAccessOverrideMode[] = [
    tenantOverrides?.templates?.[tid] ?? "catalog",
    tenantOverrides?.categories?.[cat] ?? "catalog",
    platformOverrides?.templates?.[tid] ?? "catalog",
    platformOverrides?.categories?.[cat] ?? "catalog",
  ];

  for (const mode of chain) {
    if (mode === "force_free") return "free";
    if (mode === "force_premium") return "premium";
  }
  return template.tier;
}
