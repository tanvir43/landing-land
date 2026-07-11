import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";

import { requireSuperAdmin } from "@/lib/api-helpers";
import { ALL_TEMPLATES } from "@/lib/landing-templates";
import { prisma } from "@/lib/prisma";
import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import {
  serializeTemplatePricingStorage,
  splitTemplatePricingStorage,
} from "@/lib/template-pricing";

export const dynamic = "force-dynamic";

const TEMPLATE_IDS = new Set(ALL_TEMPLATES.map((t) => t.id));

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
  const templateId = typeof src.templateId === "string" ? src.templateId.trim() : "";
  if (!templateId || !TEMPLATE_IDS.has(templateId)) {
    return NextResponse.json({ error: "Unknown template id." }, { status: 400 });
  }

  const site = await prisma.siteSettings.findUnique({
    where: { id: "site" },
    select: { templatePricing: true },
  });

  const { overrides, planDefaults } = splitTemplatePricingStorage(site?.templatePricing);

  if (src.price === null) {
    delete overrides[templateId];
  } else {
    const price = typeof src.price === "number" ? src.price : Number(src.price);
    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json({ error: "price must be a positive number or null." }, { status: 400 });
    }
    const compareAtRaw =
      src.compareAtPrice === null || src.compareAtPrice === undefined
        ? null
        : typeof src.compareAtPrice === "number"
          ? src.compareAtPrice
          : Number(src.compareAtPrice);
    const compareAt =
      compareAtRaw != null && Number.isFinite(compareAtRaw) && compareAtRaw > price
        ? Math.round(compareAtRaw)
        : null;
    const forPlanRaw = src.forPlan;
    const forPlan =
      typeof forPlanRaw === "string" &&
      (forPlanRaw === "regular" || forPlanRaw === "standard" || forPlanRaw === "premium")
        ? (forPlanRaw as LandingTemplateProductPlan)
        : undefined;
    overrides[templateId] = {
      price: Math.round(price),
      compareAtPrice: compareAt,
      ...(forPlan ? { forPlan } : {}),
    };
  }

  const json = serializeTemplatePricingStorage(overrides, planDefaults);

  try {
    await prisma.siteSettings.upsert({
      where: { id: "site" },
      create: {
        id: "site",
        templatePricing: json as Prisma.InputJsonValue,
      },
      update: {
        templatePricing: json as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json({
      ok: true,
      templateId,
      hasOverride: Object.prototype.hasOwnProperty.call(overrides, templateId),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update template price" }, { status: 500 });
  }
}
