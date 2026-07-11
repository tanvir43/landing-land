import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/api-helpers";
import { ALL_TEMPLATES, getTemplateById, getTemplateProductPlan } from "@/lib/landing-templates";
import {
  normalizeTemplateProductPlanPatch,
  parseTemplateProductPlanOverrides,
  resolveCatalogTemplatePlan,
  serializeTemplateProductPlanOverrides,
} from "@/lib/template-product-plan-overrides";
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
  const templateId = typeof src.templateId === "string" ? src.templateId : "";
  const patch = normalizeTemplateProductPlanPatch(templateId, src.plan, TEMPLATE_IDS);
  if ("error" in patch) {
    return NextResponse.json({ error: patch.error }, { status: 400 });
  }

  const site = await prisma.siteSettings.findUnique({
    where: { id: "site" },
    select: { templateProductPlanOverrides: true, templatePricing: true },
  });
  const current = parseTemplateProductPlanOverrides(site?.templateProductPlanOverrides);
  const next = { ...current };

  const template = getTemplateById(templateId);
  const oldPlan = template ? resolveCatalogTemplatePlan(template, current) : null;

  if (src.plan === "default") {
    delete next[templateId];
  } else {
    Object.assign(next, patch.value);
  }

  const newPlan = template ? resolveCatalogTemplatePlan(template, next) : null;
  const planChanged = oldPlan !== newPlan;

  const planJson = serializeTemplateProductPlanOverrides(next);

  let pricingJson: Record<string, { price: number; compareAtPrice: number | null }> | undefined;
  if (planChanged) {
    const { overrides, planDefaults } = splitTemplatePricingStorage(site?.templatePricing);
    delete overrides[templateId];
    pricingJson = serializeTemplatePricingStorage(overrides, planDefaults);
  }

  try {
    await prisma.siteSettings.upsert({
      where: { id: "site" },
      create: {
        id: "site",
        templateProductPlanOverrides: planJson as Prisma.InputJsonValue,
        ...(pricingJson
          ? { templatePricing: pricingJson as Prisma.InputJsonValue }
          : {}),
      },
      update: {
        templateProductPlanOverrides: planJson as Prisma.InputJsonValue,
        ...(pricingJson
          ? { templatePricing: pricingJson as Prisma.InputJsonValue }
          : {}),
      },
    });
    return NextResponse.json({
      ok: true,
      plan: next[templateId] ?? getDefaultPlanLabel(templateId),
      planChanged,
      priceOverrideCleared: planChanged,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update template plan" }, { status: 500 });
  }
}

function getDefaultPlanLabel(templateId: string): string {
  const t = getTemplateById(templateId);
  if (!t) return "unknown";
  return getTemplateProductPlan(t);
}
