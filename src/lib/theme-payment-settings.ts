export type ThemePaymentMethod = "bkash" | "nagad";

export type ThemePaymentSettings = {
  /** Primary / legacy single number (kept for older API consumers). */
  bkashNumber: string;
  nagadNumber: string;
  /** Send-money numbers shown on the checkout card. */
  bkashNumbers: string[];
  nagadNumbers: string[];
  bkashEnabled: boolean;
  nagadEnabled: boolean;
  paymentTitle: string;
  bkashInstruction: string;
  nagadInstruction: string;
  transactionIdHint: string;
  confirmUnlockCta: string;
  confirmRenewCta: string;
};

export const DEFAULT_THEME_PAYMENT_SETTINGS: ThemePaymentSettings = {
  bkashNumber: "01602071825",
  nagadNumber: "01602071825",
  bkashNumbers: ["01602071825"],
  nagadNumbers: ["01602071825"],
  bkashEnabled: true,
  nagadEnabled: true,
  paymentTitle: "Select Payment Method",
  bkashInstruction: "এই নাম্বারে সেন্ড মানি করে ট্রানজেকশন আইডি নিচে লিখুন",
  nagadInstruction: "এই নাম্বারে সেন্ড মানি করে ট্রানজেকশন আইডি নিচে লিখুন",
  transactionIdHint: "Please complete the payment first, then enter the transaction ID",
  confirmUnlockCta: "Confirm Order",
  confirmRenewCta: "Confirm Renew",
};

const STRING_KEYS = [
  "paymentTitle",
  "bkashInstruction",
  "nagadInstruction",
  "transactionIdHint",
  "confirmUnlockCta",
  "confirmRenewCta",
] as const satisfies readonly (keyof ThemePaymentSettings)[];

function trimPhone(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed || null;
}

/** Deduped, trimmed phones; empty input → empty list (allows clearing). */
export function normalizePhoneList(raw: unknown, fallback: string[]): string[] {
  if (Array.isArray(raw)) {
    const out: string[] = [];
    const seen = new Set<string>();
    for (const item of raw) {
      const phone = trimPhone(item);
      if (!phone || seen.has(phone)) continue;
      seen.add(phone);
      out.push(phone);
    }
    return out;
  }

  const single = trimPhone(raw);
  if (single) return [single];
  return [...fallback];
}

function syncPrimaryNumber(numbers: string[], fallback: string): string {
  return numbers[0] ?? fallback;
}

export function parseThemePaymentSettings(raw: unknown): ThemePaymentSettings {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ...DEFAULT_THEME_PAYMENT_SETTINGS, bkashNumbers: [...DEFAULT_THEME_PAYMENT_SETTINGS.bkashNumbers], nagadNumbers: [...DEFAULT_THEME_PAYMENT_SETTINGS.nagadNumbers] };
  }

  const input = raw as Record<string, unknown>;
  const out: ThemePaymentSettings = {
    ...DEFAULT_THEME_PAYMENT_SETTINGS,
    bkashNumbers: [...DEFAULT_THEME_PAYMENT_SETTINGS.bkashNumbers],
    nagadNumbers: [...DEFAULT_THEME_PAYMENT_SETTINGS.nagadNumbers],
  };

  const hasBkashNumbers = "bkashNumbers" in input;
  const hasNagadNumbers = "nagadNumbers" in input;

  out.bkashNumbers = hasBkashNumbers
    ? normalizePhoneList(input.bkashNumbers, [])
    : normalizePhoneList(input.bkashNumber, out.bkashNumbers);
  out.nagadNumbers = hasNagadNumbers
    ? normalizePhoneList(input.nagadNumbers, [])
    : normalizePhoneList(input.nagadNumber, out.nagadNumbers);

  out.bkashNumber = syncPrimaryNumber(out.bkashNumbers, "");
  out.nagadNumber = syncPrimaryNumber(out.nagadNumbers, "");

  out.bkashEnabled = input.bkashEnabled !== false;
  out.nagadEnabled = input.nagadEnabled !== false;

  for (const key of STRING_KEYS) {
    const value = input[key];
    if (typeof value === "string" && value.trim()) {
      out[key] = value.trim();
    }
  }

  return out;
}

export function normalizeThemePaymentSettings(
  raw: unknown,
): { ok: true; value: ThemePaymentSettings } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "themePaymentSettings must be an object." };
  }

  const input = raw as Record<string, unknown>;
  // Prefer explicit arrays from the admin form; fall back to singular fields.
  const withLists = {
    ...input,
    bkashNumbers:
      "bkashNumbers" in input
        ? input.bkashNumbers
        : "bkashNumber" in input
          ? [input.bkashNumber]
          : undefined,
    nagadNumbers:
      "nagadNumbers" in input
        ? input.nagadNumbers
        : "nagadNumber" in input
          ? [input.nagadNumber]
          : undefined,
  };

  return { ok: true, value: parseThemePaymentSettings(withLists) };
}

export function isThemePaymentMethod(value: unknown): value is ThemePaymentMethod {
  return value === "bkash" || value === "nagad";
}

export function themePaymentNumbers(
  settings: ThemePaymentSettings,
  method: ThemePaymentMethod,
): string[] {
  const list = method === "bkash" ? settings.bkashNumbers : settings.nagadNumbers;
  if (list.length > 0) return list;
  const legacy = method === "bkash" ? settings.bkashNumber : settings.nagadNumber;
  return legacy.trim() ? [legacy.trim()] : [];
}

export function listEnabledThemePaymentMethods(
  settings: ThemePaymentSettings,
): ThemePaymentMethod[] {
  const methods: ThemePaymentMethod[] = [];
  if (settings.bkashEnabled && themePaymentNumbers(settings, "bkash").length > 0) {
    methods.push("bkash");
  }
  if (settings.nagadEnabled && themePaymentNumbers(settings, "nagad").length > 0) {
    methods.push("nagad");
  }
  return methods;
}

export function defaultThemePaymentMethod(
  settings: ThemePaymentSettings,
): ThemePaymentMethod | null {
  return listEnabledThemePaymentMethods(settings)[0] ?? null;
}

export function themePaymentNumber(
  settings: ThemePaymentSettings,
  method: ThemePaymentMethod,
): string {
  return themePaymentNumbers(settings, method)[0] ?? "";
}
