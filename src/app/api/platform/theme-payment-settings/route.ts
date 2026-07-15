import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";

import { requireSuperAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_THEME_PAYMENT_SETTINGS,
  normalizeThemePaymentSettings,
  parseThemePaymentSettings,
} from "@/lib/theme-payment-settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  try {
    const site = await prisma.siteSettings.findUnique({
      where: { id: "site" },
      select: { themePaymentSettings: true },
    });

    const settings = parseThemePaymentSettings(site?.themePaymentSettings);
    return NextResponse.json({ settings, defaults: DEFAULT_THEME_PAYMENT_SETTINGS });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load theme payment settings" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const src = body as Record<string, unknown>;
  const normalized = normalizeThemePaymentSettings(src.settings ?? src);
  if (!normalized.ok) {
    return NextResponse.json({ error: normalized.error }, { status: 400 });
  }

  try {
    await prisma.siteSettings.upsert({
      where: { id: "site" },
      create: {
        id: "site",
        themePaymentSettings: normalized.value as Prisma.InputJsonValue,
      },
      update: {
        themePaymentSettings: normalized.value as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json({ ok: true, settings: normalized.value });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to save theme payment settings" }, { status: 500 });
  }
}
