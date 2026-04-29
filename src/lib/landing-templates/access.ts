import { ALL_THEMES_FREE } from "@/lib/flags";
import type { LandingTemplate } from "./types";
import {
  resolveEffectiveTemplateTier,
  type TemplateAccessOverrides,
} from "@/lib/template-access-plan";

/** Minimal tenant shape this module needs — avoids a hard Prisma import. */
export type PremiumUnlockableTenant = {
  premiumThemesUnlocked?: boolean | null;
};

/** Optional overrides from `SiteSettings.templateAccessPlan` + `Tenant.settings.templateAccess`. */
export type TemplateGateContext = {
  platformOverrides: TemplateAccessOverrides;
  tenantOverrides: TemplateAccessOverrides;
};

/**
 * Returns true when the tenant can use any premium template. True when the
 * global override is on OR the tenant has unlocked premium themes.
 */
export function isTenantPremiumUnlocked(
  tenant: PremiumUnlockableTenant | null | undefined,
): boolean {
  if (ALL_THEMES_FREE) return true;
  return tenant?.premiumThemesUnlocked === true;
}

function canUseEffectiveTier(
  tenant: PremiumUnlockableTenant | null | undefined,
  effectiveTier: "free" | "premium",
): boolean {
  if (effectiveTier === "free") return true;
  return isTenantPremiumUnlocked(tenant);
}

/**
 * Returns true when the tenant is allowed to apply this template.
 * Uses catalog tier unless `gate` supplies platform/tenant overrides.
 */
export function canUseTemplate(
  tenant: PremiumUnlockableTenant | null | undefined,
  template: LandingTemplate,
  gate?: TemplateGateContext | null,
): boolean {
  const effective = gate
    ? resolveEffectiveTemplateTier(template, gate.tenantOverrides, gate.platformOverrides)
    : template.tier;
  return canUseEffectiveTier(tenant, effective);
}

/** Discriminated result for server-side checks — lets the API route map to HTTP codes. */
export type AssertTemplateResult =
  | { ok: true; template: LandingTemplate; effectiveTier: "free" | "premium" }
  | { ok: false; code: "TEMPLATE_NOT_FOUND" | "THEME_LOCKED" };

/**
 * Server-side guard: pass the resolved catalog template (or `undefined` if id unknown).
 */
export function assertCanUseTemplate(
  tenant: PremiumUnlockableTenant | null | undefined,
  template: LandingTemplate | undefined,
  gate?: TemplateGateContext | null,
): AssertTemplateResult {
  if (!template) return { ok: false, code: "TEMPLATE_NOT_FOUND" };
  const effectiveTier = gate
    ? resolveEffectiveTemplateTier(template, gate.tenantOverrides, gate.platformOverrides)
    : template.tier;
  if (!canUseEffectiveTier(tenant, effectiveTier)) return { ok: false, code: "THEME_LOCKED" };
  return { ok: true, template, effectiveTier };
}
