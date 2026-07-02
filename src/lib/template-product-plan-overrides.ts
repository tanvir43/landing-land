import type { LandingTemplate, LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import { getTemplateProductPlan } from "@/lib/landing-templates/product-plan";

const PLANS = new Set<LandingTemplateProductPlan>(["regular", "standard", "premium"]);

/**
 * Super-admin overrides for catalog plan badges on `/templates`.
 * - Key absent → use built-in default (`getTemplateProductPlan`).
 * - Key present with a plan → show that plan badge.
 * - Key present with `null` → hide the plan badge for that template.
 */
export type TemplateProductPlanOverrideMap = Record<string, LandingTemplateProductPlan | null>;

export function parseTemplateProductPlanOverrides(raw: unknown): TemplateProductPlanOverrideMap {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: TemplateProductPlanOverrideMap = {};
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!id) continue;
    if (value === null) {
      out[id] = null;
      continue;
    }
    if (typeof value === "string" && PLANS.has(value as LandingTemplateProductPlan)) {
      out[id] = value as LandingTemplateProductPlan;
    }
  }
  return out;
}

export function serializeTemplateProductPlanOverrides(
  map: TemplateProductPlanOverrideMap,
): Record<string, LandingTemplateProductPlan | null> {
  return { ...map };
}

export function resolveCatalogTemplatePlan(
  template: LandingTemplate,
  overrides: TemplateProductPlanOverrideMap,
): LandingTemplateProductPlan | null {
  if (Object.prototype.hasOwnProperty.call(overrides, template.id)) {
    return overrides[template.id] ?? null;
  }
  return getTemplateProductPlan(template);
}

export function normalizeTemplateProductPlanPatch(
  templateId: string,
  plan: unknown,
  templateIds: ReadonlySet<string>,
): { value: TemplateProductPlanOverrideMap } | { error: string } {
  const id = templateId.trim();
  if (!id) return { error: "templateId is required." };
  if (!templateIds.has(id)) return { error: `Unknown template id "${id}".` };

  if (plan === null) {
    return { value: { [id]: null } };
  }
  if (plan === "default") {
    return { value: {} };
  }
  if (typeof plan !== "string" || !PLANS.has(plan as LandingTemplateProductPlan)) {
    return { error: 'plan must be "regular", "standard", "premium", null, or "default".' };
  }
  return { value: { [id]: plan as LandingTemplateProductPlan } };
}
