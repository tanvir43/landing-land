import { NextResponse } from "next/server";

import { getThemePaymentSettings } from "@/lib/theme-payment-settings.server";
import { DEFAULT_THEME_PAYMENT_SETTINGS } from "@/lib/theme-payment-settings";

export const dynamic = "force-dynamic";

/** Public read — send-money numbers are shown on checkout modals. */
export async function GET() {
  const settings = await getThemePaymentSettings();
  return NextResponse.json({ settings });
}

export async function OPTIONS() {
  return NextResponse.json({ defaults: DEFAULT_THEME_PAYMENT_SETTINGS });
}
