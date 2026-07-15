import { describe, expect, it } from "vitest";

import {
  isTemplateEntitlementExpired,
  templateExpiresAt,
} from "@/lib/template-entitlement-expiry";

describe("template-entitlement-expiry", () => {
  it("expires one calendar month after purchase", () => {
    const purchasedAt = new Date("2026-01-15T10:00:00.000Z");
    const expiresAt = templateExpiresAt(purchasedAt);
    expect(expiresAt.getMonth()).toBe(1);
    expect(expiresAt.getDate()).toBe(15);
  });

  it("detects expired entitlements", () => {
    const purchasedAt = new Date("2025-01-01T00:00:00.000Z");
    const now = new Date("2026-07-13T00:00:00.000Z");
    expect(isTemplateEntitlementExpired(purchasedAt, now)).toBe(true);
  });

  it("keeps active entitlements within the billing period", () => {
    const purchasedAt = new Date("2026-07-01T00:00:00.000Z");
    const now = new Date("2026-07-13T00:00:00.000Z");
    expect(isTemplateEntitlementExpired(purchasedAt, now)).toBe(false);
  });
});
