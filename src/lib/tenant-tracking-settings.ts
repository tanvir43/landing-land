function isRecord(v: unknown): v is Record<string, unknown> {
  return v != null && typeof v === "object" && !Array.isArray(v);
}

/** Persisted on `Tenant.trackingSettings` (JSON). Never expose `metaConversionsAccessToken` to the browser. */
export type TenantTrackingSettings = {
  metaPixelEnabled?: boolean;
  defaultMetaPixelId?: string;
  /** GA4 Measurement ID (e.g. `G-ABC123XYZ`). Tenant default for all published landing pages. */
  googleAnalyticsMeasurementId?: string;
  /**
   * When false, server-side Conversions API calls do not use the tenant token (token may remain stored).
   * Omitted or true: use the tenant token when present.
   */
  metaConversionsApiEnabled?: boolean;
  /** True when a non-empty Conversions API token is stored (token itself is server-only). */
  metaConversionsAccessTokenSet?: boolean;
};

/** Full JSON row including secrets — use only on the server. */
export type TenantTrackingSettingsInternal = TenantTrackingSettings & {
  metaConversionsAccessToken?: string;
};

export function trimMetaPixelIdInput(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const t = raw.trim();
  if (!t) return undefined;
  if (!/^\d{5,20}$/.test(t)) return undefined;
  return t;
}

/** GA4 Measurement ID format: `G-` followed by alphanumeric characters. */
export function trimGa4MeasurementIdInput(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const t = raw.trim();
  if (!t) return undefined;
  if (!/^G-[A-Z0-9]+$/i.test(t)) return undefined;
  return t.toUpperCase();
}

export function trimMetaCapiTokenInput(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const t = raw.trim();
  if (!t) return undefined;
  if (t.length < 20) return undefined;
  return t;
}

/** Read raw JSON from DB (includes optional CAPI token). Server-only. */
export function readTenantTrackingJson(raw: unknown): TenantTrackingSettingsInternal {
  if (!isRecord(raw)) return {};
  const metaPixelEnabled = raw.metaPixelEnabled === true;
  const defaultMetaPixelId = trimMetaPixelIdInput(raw.defaultMetaPixelId);
  const metaConversionsAccessToken = trimMetaCapiTokenInput(raw.metaConversionsAccessToken);
  const metaConversionsApiEnabled =
    raw.metaConversionsApiEnabled === false
      ? false
      : raw.metaConversionsApiEnabled === true
        ? true
        : undefined;
  const googleAnalyticsMeasurementId = trimGa4MeasurementIdInput(raw.googleAnalyticsMeasurementId);
  return {
    ...(metaPixelEnabled ? { metaPixelEnabled: true } : {}),
    ...(defaultMetaPixelId ? { defaultMetaPixelId } : {}),
    ...(googleAnalyticsMeasurementId ? { googleAnalyticsMeasurementId } : {}),
    ...(metaConversionsAccessToken ? { metaConversionsAccessToken } : {}),
    ...(metaConversionsApiEnabled !== undefined ? { metaConversionsApiEnabled } : {}),
  };
}

/** Safe for admin UI / API responses (strips the access token). */
export function parseTenantTrackingSettings(raw: unknown): TenantTrackingSettings {
  const r = readTenantTrackingJson(raw);
  const hasToken = Boolean(r.metaConversionsAccessToken);
  return {
    ...(r.metaPixelEnabled ? { metaPixelEnabled: true } : {}),
    ...(r.defaultMetaPixelId ? { defaultMetaPixelId: r.defaultMetaPixelId } : {}),
    ...(r.googleAnalyticsMeasurementId
      ? { googleAnalyticsMeasurementId: r.googleAnalyticsMeasurementId }
      : {}),
    ...(r.metaConversionsApiEnabled === false ? { metaConversionsApiEnabled: false } : {}),
    ...(r.metaConversionsApiEnabled === true ? { metaConversionsApiEnabled: true } : {}),
    ...(hasToken ? { metaConversionsAccessTokenSet: true } : {}),
  };
}

export function serializeTenantTrackingSettingsPatch(input: {
  metaPixelEnabled: boolean;
  defaultMetaPixelId: string;
  metaConversionsApiEnabled: boolean;
  googleAnalyticsMeasurementId?: string;
}): TenantTrackingSettingsInternal {
  const defaultMetaPixelId = trimMetaPixelIdInput(input.defaultMetaPixelId);
  const googleAnalyticsMeasurementId = trimGa4MeasurementIdInput(input.googleAnalyticsMeasurementId);
  return {
    metaPixelEnabled: input.metaPixelEnabled,
    metaConversionsApiEnabled: input.metaConversionsApiEnabled,
    ...(defaultMetaPixelId ? { defaultMetaPixelId } : {}),
    ...(googleAnalyticsMeasurementId ? { googleAnalyticsMeasurementId } : {}),
  };
}
