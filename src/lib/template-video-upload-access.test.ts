import { describe, expect, it } from "vitest";

import {
  isDeviceVideoUploadLocked,
  shouldUpgradeProductPlan,
} from "@/lib/template-video-upload-access";

describe("template-video-upload-access", () => {
  it("locks device upload for regular/standard catalog without premium entitlement", () => {
    expect(isDeviceVideoUploadLocked("standard", null)).toBe(true);
    expect(isDeviceVideoUploadLocked("regular", "standard")).toBe(true);
  });

  it("unlocks device upload for premium catalog or premium entitlement", () => {
    expect(isDeviceVideoUploadLocked("premium", null)).toBe(false);
    expect(isDeviceVideoUploadLocked("standard", "premium")).toBe(false);
  });

  it("upgrades entitlement plan when checkout tier is higher", () => {
    expect(shouldUpgradeProductPlan(null, "premium")).toBe(true);
    expect(shouldUpgradeProductPlan("standard", "premium")).toBe(true);
    expect(shouldUpgradeProductPlan("premium", "standard")).toBe(false);
  });
});
