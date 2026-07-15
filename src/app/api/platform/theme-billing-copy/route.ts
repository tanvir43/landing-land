import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";

import { requireSuperAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_THEME_BILLING_COPY,
  normalizeThemeBillingCopy,
  parseThemeBillingCopy,
} from "@/lib/template-billing-copy";

export const dynamic = "force-dynamic";

export async function GET() {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  const site = await prisma.siteSettings.findUnique({
    where: { id: "site" },
    select: { themeBillingCopy: true },
  });

  const copy = parseThemeBillingCopy(site?.themeBillingCopy);
  return NextResponse.json({ copy, defaults: DEFAULT_THEME_BILLING_COPY });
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
  const normalized = normalizeThemeBillingCopy(src.copy ?? src);
  if (!normalized.ok) {
    return NextResponse.json({ error: normalized.error }, { status: 400 });
  }

  try {
    await prisma.siteSettings.upsert({
      where: { id: "site" },
      create: {
        id: "site",
        themeBillingCopy: normalized.value as Prisma.InputJsonValue,
      },
      update: {
        themeBillingCopy: normalized.value as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json({ ok: true, copy: normalized.value });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to save theme billing copy" }, { status: 500 });
  }
}
