/**
 * Tenant workspace branding (`Tenant.branding` JSON).
 * `landingLogo` controls where the store logo appears on public landing pages.
 */

export type LandingLogoPlacement = "none" | "header" | "footer" | "both";

export type LandingLogoScope = "all" | "per-template";

export type TenantLandingLogoConfig = {
  /** When false, logo is hidden on landings even if `logoUrl` is set. */
  enabled?: boolean;
  /** Default placement when `scope` is `"all"`, or fallback for per-template rows without an override. */
  placement?: LandingLogoPlacement;
  scope?: LandingLogoScope;
  /** `templateId` → placement (only used when `scope` is `"per-template"`). */
  templateOverrides?: Record<string, LandingLogoPlacement>;
};

export type TenantBranding = {
  displayName?: string;
  accentColor?: string;
  logoUrl?: string;
  landingLogo?: TenantLandingLogoConfig;
};

export type ResolvedLandingLogoSlots = {
  logoUrl: string;
  displayName: string;
  header: boolean;
  footer: boolean;
};

const PLACEMENTS = new Set<LandingLogoPlacement>(["none", "header", "footer", "both"]);
const SCOPES = new Set<LandingLogoScope>(["all", "per-template"]);

export function parseTenantBranding(value: unknown): TenantBranding {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const o = value as Record<string, unknown>;
  const branding: TenantBranding = {};
  if (typeof o.displayName === "string" && o.displayName.trim()) {
    branding.displayName = o.displayName.trim();
  }
  if (typeof o.accentColor === "string" && o.accentColor.trim()) {
    branding.accentColor = o.accentColor.trim();
  }
  if (typeof o.logoUrl === "string" && o.logoUrl.trim()) {
    branding.logoUrl = o.logoUrl.trim();
  }
  const landingLogo = parseLandingLogoConfig(o.landingLogo);
  if (landingLogo) branding.landingLogo = landingLogo;
  return branding;
}

function parseLandingLogoConfig(value: unknown): TenantLandingLogoConfig | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const o = value as Record<string, unknown>;
  const cfg: TenantLandingLogoConfig = {};

  if (o.enabled === false) cfg.enabled = false;
  else if (o.enabled === true) cfg.enabled = true;

  if (typeof o.placement === "string" && PLACEMENTS.has(o.placement as LandingLogoPlacement)) {
    cfg.placement = o.placement as LandingLogoPlacement;
  }
  if (typeof o.scope === "string" && SCOPES.has(o.scope as LandingLogoScope)) {
    cfg.scope = o.scope as LandingLogoScope;
  }

  if (o.templateOverrides && typeof o.templateOverrides === "object" && !Array.isArray(o.templateOverrides)) {
    const overrides: Record<string, LandingLogoPlacement> = {};
    for (const [key, v] of Object.entries(o.templateOverrides as Record<string, unknown>)) {
      if (typeof key === "string" && key.trim() && typeof v === "string" && PLACEMENTS.has(v as LandingLogoPlacement)) {
        overrides[key.trim()] = v as LandingLogoPlacement;
      }
    }
    if (Object.keys(overrides).length > 0) cfg.templateOverrides = overrides;
  }

  if (
    cfg.enabled !== undefined ||
    cfg.placement !== undefined ||
    cfg.scope !== undefined ||
    cfg.templateOverrides
  ) {
    return cfg;
  }
  return undefined;
}

function placementToSlots(placement: LandingLogoPlacement): { header: boolean; footer: boolean } {
  return {
    header: placement === "header" || placement === "both",
    footer: placement === "footer" || placement === "both",
  };
}

function resolvePlacement(
  branding: TenantBranding,
  templateId: string | null | undefined,
): LandingLogoPlacement {
  const ll = branding.landingLogo;
  const defaultPlacement: LandingLogoPlacement = ll?.placement ?? "footer";
  const scope = ll?.scope ?? "all";

  if (scope === "per-template") {
    const tid = templateId?.trim();
    if (tid && ll?.templateOverrides?.[tid]) {
      return ll.templateOverrides[tid];
    }
    return "none";
  }

  return defaultPlacement;
}

/** Whether the tenant logo should render in header/footer for this landing page. */
export function resolveTenantLandingLogoSlots(
  branding: TenantBranding,
  templateId: string | null | undefined,
  companyNameFallback: string,
): ResolvedLandingLogoSlots | null {
  const logoUrl = branding.logoUrl?.trim();
  if (!logoUrl) return null;
  if (branding.landingLogo?.enabled === false) return null;

  const placement = resolvePlacement(branding, templateId);
  if (placement === "none") return null;

  const slots = placementToSlots(placement);
  return {
    logoUrl,
    displayName: branding.displayName?.trim() || companyNameFallback,
    ...slots,
  };
}

export function parseLandingLogoFromBody(value: unknown): TenantLandingLogoConfig | null {
  if (value === null) return null;
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const o = value as Record<string, unknown>;
  const cfg: TenantLandingLogoConfig = {};

  if (o.enabled === false) cfg.enabled = false;
  else if (o.enabled === true) cfg.enabled = true;

  if (typeof o.placement === "string") {
    if (!PLACEMENTS.has(o.placement as LandingLogoPlacement)) return null;
    cfg.placement = o.placement as LandingLogoPlacement;
  }

  if (typeof o.scope === "string") {
    if (!SCOPES.has(o.scope as LandingLogoScope)) return null;
    cfg.scope = o.scope as LandingLogoScope;
  }

  if (o.templateOverrides === null) {
    cfg.templateOverrides = {};
  } else if (
    o.templateOverrides &&
    typeof o.templateOverrides === "object" &&
    !Array.isArray(o.templateOverrides)
  ) {
    const overrides: Record<string, LandingLogoPlacement> = {};
    for (const [key, v] of Object.entries(o.templateOverrides as Record<string, unknown>)) {
      if (typeof key !== "string" || !key.trim()) continue;
      if (typeof v !== "string" || !PLACEMENTS.has(v as LandingLogoPlacement)) continue;
      overrides[key.trim()] = v as LandingLogoPlacement;
    }
    cfg.templateOverrides = overrides;
  }

  return cfg;
}

/** Merge incoming branding patch onto existing JSON (partial updates). */
export function mergeTenantBrandingPatch(
  existing: unknown,
  patch: Record<string, unknown>,
): TenantBranding {
  const prev = parseTenantBranding(existing);
  const next: TenantBranding = { ...prev };

  if ("displayName" in patch) {
    const v = patch.displayName;
    if (typeof v === "string" && v.trim()) next.displayName = v.trim();
    else delete next.displayName;
  }
  if ("accentColor" in patch) {
    const v = patch.accentColor;
    if (typeof v === "string" && v.trim()) next.accentColor = v.trim();
    else delete next.accentColor;
  }
  if ("logoUrl" in patch) {
    const v = patch.logoUrl;
    if (typeof v === "string" && v.trim()) next.logoUrl = v.trim();
    else delete next.logoUrl;
  }
  if ("landingLogo" in patch) {
    const parsed = parseLandingLogoFromBody(patch.landingLogo);
    if (parsed === null) delete next.landingLogo;
    else next.landingLogo = parsed;
  }

  return next;
}
