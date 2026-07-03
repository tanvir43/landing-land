import type { LandingSettings } from "@/components/landing/types";

export type DeliveryZoneKey = "inside" | "outside";

export type DeliveryZoneOption = {
  key: DeliveryZoneKey;
  label: string;
  charge: number;
};

export type ResolvedDeliveryZones = {
  /** Whether the two-zone (inside/outside) selector should be shown at checkout. */
  enabled: boolean;
  options: DeliveryZoneOption[];
  /** Flat charge used when zones are disabled. */
  fallbackCharge: number;
};

/** Settings fields needed to resolve delivery zones (client-serialized numbers). */
type DeliverySettings = Pick<
  LandingSettings,
  | "deliveryChargeDefault"
  | "deliveryZonesEnabled"
  | "deliveryChargeInside"
  | "deliveryChargeOutside"
  | "deliveryZoneInsideLabel"
  | "deliveryZoneOutsideLabel"
>;

/**
 * Normalizes the site's delivery settings into a checkout-ready shape.
 * When zones are enabled, returns the inside/outside options with labels and
 * charges; otherwise callers should use `fallbackCharge` (flat delivery).
 */
export function resolveDeliveryZones(settings: DeliverySettings): ResolvedDeliveryZones {
  const fallbackCharge = Number(settings.deliveryChargeDefault) || 0;
  const inside = Number(settings.deliveryChargeInside) || 0;
  const outside = Number(settings.deliveryChargeOutside) || 0;
  return {
    enabled: settings.deliveryZonesEnabled === true,
    fallbackCharge,
    options: [
      {
        key: "inside",
        label: settings.deliveryZoneInsideLabel?.trim() || "ঢাকার ভিতরে",
        charge: inside,
      },
      {
        key: "outside",
        label: settings.deliveryZoneOutsideLabel?.trim() || "ঢাকার বাহিরে",
        charge: outside,
      },
    ],
  };
}

/** Resolves the delivery charge for a chosen zone, falling back to the flat charge. */
export function deliveryChargeForZone(
  settings: DeliverySettings,
  zone: DeliveryZoneKey | null | undefined,
): number {
  const resolved = resolveDeliveryZones(settings);
  if (!resolved.enabled || !zone) return resolved.fallbackCharge;
  const match = resolved.options.find((o) => o.key === zone);
  return match ? match.charge : resolved.fallbackCharge;
}

/** Parses an untrusted zone value from a request body. */
export function parseDeliveryZoneKey(raw: unknown): DeliveryZoneKey | null {
  return raw === "inside" || raw === "outside" ? raw : null;
}
