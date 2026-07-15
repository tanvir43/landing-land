import { getOrCreateSiteSettings } from "@/lib/settings";
import { parseThemeBillingCopy, type ThemeBillingCopy } from "@/lib/template-billing-copy";

export async function getThemeBillingCopy(): Promise<ThemeBillingCopy> {
  const settings = await getOrCreateSiteSettings();
  const raw = (settings as { themeBillingCopy?: unknown }).themeBillingCopy;
  return parseThemeBillingCopy(raw);
}
