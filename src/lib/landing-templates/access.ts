import { ALL_THEMES_FREE } from "@/lib/flags";
import type { LandingTemplate } from "./types";
import {
  resolveTemplateAccess,
  type TemplateAccessOverrides,
} from "@/lib/template-access-plan";

/** Minimal tenant shape this module needs — avoids a hard Prisma import. */
export type PremiumUnlockableTenant = {
  premiumThemesUnlocked?: boolean | null;
};

/** Optional overrides from `SiteSettings.templateAccessPlan` + `Tenant.settings.templateAccess`. */
export type TemplateGateContext = {
  /** Matches `Tenant.plan` for resolving `platformOverrides.plans[plan]`. */
  tenantPlan: string;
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
  if (!gate) {
    return canUseEffectiveTier(tenant, template.tier);
  }
  const resolved = resolveTemplateAccess(
    template,
    gate.tenantPlan,
    gate.tenantOverrides,
    gate.platformOverrides,
  );
  if (resolved.hidden) return false;
  return canUseEffectiveTier(tenant, resolved.effectiveTier);
}

/** Discriminated result for server-side checks — lets the API route map to HTTP codes. */
export type AssertTemplateResult =
  | { ok: true; template: LandingTemplate; effectiveTier: "free" | "premium" }
  | { ok: false; code: "TEMPLATE_NOT_FOUND" | "THEME_LOCKED" | "THEME_HIDDEN" };

/**
 * Server-side guard: pass the resolved catalog template (or `undefined` if id unknown).
 */
export function assertCanUseTemplate(
  tenant: PremiumUnlockableTenant | null | undefined,
  template: LandingTemplate | undefined,
  gate?: TemplateGateContext | null,
): AssertTemplateResult {
  if (!template) return { ok: false, code: "TEMPLATE_NOT_FOUND" };
  if (!gate) {
    if (!canUseEffectiveTier(tenant, template.tier)) return { ok: false, code: "THEME_LOCKED" };
    return { ok: true, template, effectiveTier: template.tier };
  }
  const resolved = resolveTemplateAccess(
    template,
    gate.tenantPlan,
    gate.tenantOverrides,
    gate.platformOverrides,
  );
  if (resolved.hidden) return { ok: false, code: "THEME_HIDDEN" };
  if (!canUseEffectiveTier(tenant, resolved.effectiveTier)) return { ok: false, code: "THEME_LOCKED" };
  return { ok: true, template, effectiveTier: resolved.effectiveTier };
}
