import { describe, expect, it } from "vitest";

import {
  DEFAULT_THEME_BILLING_COPY,
  parseThemeBillingCopy,
} from "@/lib/template-billing-copy";

describe("parseThemeBillingCopy", () => {
  it("returns defaults for empty input", () => {
    expect(parseThemeBillingCopy(null)).toEqual(DEFAULT_THEME_BILLING_COPY);
    expect(parseThemeBillingCopy(undefined)).toEqual(DEFAULT_THEME_BILLING_COPY);
  });

  it("merges non-empty string overrides", () => {
    const copy = parseThemeBillingCopy({
      expiredBadgeLabel: "  মেয়াদ শেষ  ",
      renewModalCta: "আবার চালু করুন",
    });
    expect(copy.expiredBadgeLabel).toBe("মেয়াদ শেষ");
    expect(copy.renewModalCta).toBe("আবার চালু করুন");
    expect(copy.yourThemesIntro).toBe(DEFAULT_THEME_BILLING_COPY.yourThemesIntro);
  });

  it("ignores blank strings", () => {
    const copy = parseThemeBillingCopy({ renewModalCta: "   " });
    expect(copy.renewModalCta).toBe(DEFAULT_THEME_BILLING_COPY.renewModalCta);
  });
});
