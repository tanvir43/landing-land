import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";

const PLAN_RANK: Record<LandingTemplateProductPlan, number> = {
  regular: 0,
  standard: 1,
  premium: 2,
};

export function isProductPlan(value: unknown): value is LandingTemplateProductPlan {
  return value === "regular" || value === "standard" || value === "premium";
}

export function compareProductPlans(
  a: LandingTemplateProductPlan,
  b: LandingTemplateProductPlan,
): number {
  return PLAN_RANK[a] - PLAN_RANK[b];
}

/** True when checkout tier `next` is strictly higher than `current`. */
export function shouldUpgradeProductPlan(
  current: LandingTemplateProductPlan | null | undefined,
  next: LandingTemplateProductPlan,
): boolean {
  if (!current) return true;
  return compareProductPlans(next, current) > 0;
}

/**
 * Device video upload requires premium when the template catalog tier is
 * regular/standard — unless the tenant unlocked this template at premium.
 */
export function isDeviceVideoUploadLocked(
  catalogPlan: LandingTemplateProductPlan | null | undefined,
  entitlementPlan: LandingTemplateProductPlan | null | undefined,
): boolean {
  if (catalogPlan === "premium") return false;
  if (catalogPlan !== "regular" && catalogPlan !== "standard") return false;
  return entitlementPlan !== "premium";
}
