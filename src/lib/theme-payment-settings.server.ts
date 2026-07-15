import { getOrCreateSiteSettings } from "@/lib/settings";
import { parseThemePaymentSettings, type ThemePaymentSettings } from "@/lib/theme-payment-settings";

export async function getThemePaymentSettings(): Promise<ThemePaymentSettings> {
  const settings = await getOrCreateSiteSettings();
  const raw = (settings as { themePaymentSettings?: unknown }).themePaymentSettings;
  return parseThemePaymentSettings(raw);
}
