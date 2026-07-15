export type ThemeBillingCopy = {
  expiredBadgeLabel: string;
  inactiveBadgeLabel: string;
  yourThemesIntro: string;
  renewModalEyebrow: string;
  renewModalExpiredTitle: string;
  renewModalExpiredBody: string;
  renewModalAccessLine: string;
  renewModalCta: string;
  renewModalBusy: string;
  renewSuccessToast: string;
  renewStubNote: string;
  videoUploadPremiumMessage: string;
  subscriptionPeriodLabel: string;
};

export const DEFAULT_THEME_BILLING_COPY: ThemeBillingCopy = {
  expiredBadgeLabel: "Expired",
  inactiveBadgeLabel: "Inactive",
  yourThemesIntro:
    "থিমগুলো যা আপনি কিনেছেন বা আনলক করেছেন। প্রতিটি থিম ১ মাসের জন্য সক্রিয় থাকে। মেয়াদ শেষ হলে রিনিউ করুন।",
  renewModalEyebrow: "মেয়াদ শেষ",
  renewModalExpiredTitle: "এই থিমের ১ মাসের মেয়াদ শেষ হয়ে গেছে।",
  renewModalExpiredBody:
    "আবার ব্যবহার ও এডিট করতে রিনিউ করুন — আরও ১ মাসের জন্য অ্যাক্সেস পাবেন।",
  renewModalAccessLine: "আরও ১ মাসের সম্পূর্ণ অ্যাক্সেস",
  renewModalCta: "রিনিউ করুন",
  renewModalBusy: "রিনিউ হচ্ছে…",
  renewSuccessToast: "থিম আরও ১ মাসের জন্য রিনিউ হয়েছে!",
  renewStubNote:
    "পেমেন্ট সম্পন্ন করে ট্রানজেকশন আইডি দিয়ে কনফার্ম করুন।",
  videoUploadPremiumMessage: "Device থেকে ভিডিও upload করতে Premium plan লাগবে।",
  subscriptionPeriodLabel: "১ মাস",
};

const COPY_KEYS = Object.keys(DEFAULT_THEME_BILLING_COPY) as (keyof ThemeBillingCopy)[];

export function parseThemeBillingCopy(raw: unknown): ThemeBillingCopy {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ...DEFAULT_THEME_BILLING_COPY };
  }
  const input = raw as Record<string, unknown>;
  const out = { ...DEFAULT_THEME_BILLING_COPY };
  for (const key of COPY_KEYS) {
    const value = input[key];
    if (typeof value === "string" && value.trim()) {
      out[key] = value.trim();
    }
  }
  return out;
}

export function normalizeThemeBillingCopy(
  raw: unknown,
): { ok: true; value: ThemeBillingCopy } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "themeBillingCopy must be an object." };
  }
  return { ok: true, value: parseThemeBillingCopy(raw) };
}
