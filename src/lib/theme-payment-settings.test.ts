import { describe, expect, it } from "vitest";

import {
  DEFAULT_THEME_PAYMENT_SETTINGS,
  listEnabledThemePaymentMethods,
  parseThemePaymentSettings,
  themePaymentNumbers,
} from "@/lib/theme-payment-settings";

describe("parseThemePaymentSettings", () => {
  it("returns defaults for invalid input", () => {
    expect(parseThemePaymentSettings(null)).toEqual(DEFAULT_THEME_PAYMENT_SETTINGS);
  });

  it("merges legacy singular phone numbers and toggles", () => {
    const settings = parseThemePaymentSettings({
      bkashNumber: "01700000000",
      nagadEnabled: false,
      paymentTitle: "Pay now",
    });
    expect(settings.bkashNumbers).toEqual(["01700000000"]);
    expect(settings.bkashNumber).toBe("01700000000");
    expect(settings.nagadEnabled).toBe(false);
    expect(settings.paymentTitle).toBe("Pay now");
    expect(listEnabledThemePaymentMethods(settings)).toEqual(["bkash"]);
  });

  it("supports multiple numbers and clearing a method", () => {
    const settings = parseThemePaymentSettings({
      bkashEnabled: true,
      bkashNumbers: ["01711111111", "01722222222"],
      nagadEnabled: true,
      nagadNumbers: [],
    });
    expect(themePaymentNumbers(settings, "bkash")).toEqual(["01711111111", "01722222222"]);
    expect(themePaymentNumbers(settings, "nagad")).toEqual([]);
    expect(listEnabledThemePaymentMethods(settings)).toEqual(["bkash"]);
  });

  it("hides disabled methods even when numbers exist", () => {
    const settings = parseThemePaymentSettings({
      bkashEnabled: true,
      bkashNumbers: ["01602071825"],
      nagadEnabled: false,
      nagadNumbers: ["01602071825"],
    });
    expect(listEnabledThemePaymentMethods(settings)).toEqual(["bkash"]);
  });
});
