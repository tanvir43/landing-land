import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth-options";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import { getTemplateById } from "@/lib/landing-templates";
import { prisma } from "@/lib/prisma";
import { getOrCreateSiteSettings } from "@/lib/settings";
import {
  getTenantTemplateEntitlement,
  grantTemplateEntitlement,
  renewTemplateEntitlement,
  tenantOwnsTemplate,
} from "@/lib/template-entitlements";
import {
  isThemePaymentMethod,
  listEnabledThemePaymentMethods,
} from "@/lib/theme-payment-settings";
import { getThemePaymentSettings } from "@/lib/theme-payment-settings.server";
import {
  resolveTemplateCatalogPrice,
  splitTemplatePricingStorage,
} from "@/lib/template-pricing";
import {
  parseTemplateProductPlanOverrides,
  resolveCatalogTemplatePlan,
} from "@/lib/template-product-plan-overrides";
import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import { isProductPlan } from "@/lib/template-video-upload-access";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

async function resolvePurchasePrice(
  templateId: string,
  productPlan: LandingTemplateProductPlan | null,
) {
  const settings = await getOrCreateSiteSettings();
  const template = getTemplateById(templateId);
  const pricingRaw = (settings as { templatePricing?: unknown }).templatePricing;
  const { overrides, planDefaults } = splitTemplatePricingStorage(pricingRaw);
  const planOverrides = parseTemplateProductPlanOverrides(
    (settings as { templateProductPlanOverrides?: unknown }).templateProductPlanOverrides,
  );
  const catalogPlan = template ? resolveCatalogTemplatePlan(template, planOverrides) : null;
  const pricePlan = productPlan ?? catalogPlan;
  const priceEntry = resolveTemplateCatalogPrice(templateId, pricePlan, overrides, planDefaults);
  return priceEntry?.price ?? 0;
}

function parsePaymentPayload(payload: Record<string, unknown>) {
  const paymentMethod = payload.paymentMethod;
  const transactionId = payload.transactionId;
  if (!isThemePaymentMethod(paymentMethod)) {
    return { ok: false as const, error: "paymentMethod must be bkash or nagad" };
  }
  if (typeof transactionId !== "string" || transactionId.trim().length < 4) {
    return { ok: false as const, error: "A valid transaction ID is required" };
  }
  return {
    ok: true as const,
    payment: { method: paymentMethod, transactionId: transactionId.trim() },
  };
}

/**
 * POST /api/templates/[id]/purchase
 * Grants per-template entitlement for the active tenant.
 * Pass `renew: true` to extend an owned theme by one billing period.
 */
export async function POST(request: Request, context: Ctx) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  const { id: templateId } = await context.params;
  const template = getTemplateById(templateId);
  if (!template) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const payload = body as {
    confirmed?: unknown;
    productPlan?: unknown;
    renew?: unknown;
    paymentMethod?: unknown;
    transactionId?: unknown;
    phone?: unknown;
  };
  if (payload.confirmed !== true) {
    return NextResponse.json(
      { error: "Purchase must be explicitly confirmed", code: "CONFIRMATION_REQUIRED" },
      { status: 400 },
    );
  }

  const rawPhone = typeof payload.phone === "string" ? payload.phone.replace(/[\s\-()]/g, "") : "";
  const isRenew = payload.renew === true;
  if (rawPhone) {
    if (!/^01[3-9]\d{8}$/.test(rawPhone)) {
      return NextResponse.json(
        { error: "Enter a valid BD mobile number (01XXXXXXXXX)", code: "PHONE_INVALID" },
        { status: 400 },
      );
    }
  } else if (!isRenew) {
    return NextResponse.json(
      { error: "Mobile number is required", code: "PHONE_REQUIRED" },
      { status: 400 },
    );
  }

  const productPlan = isProductPlan(payload.productPlan) ? payload.productPlan : null;
  const price = await resolvePurchasePrice(templateId, productPlan);
  const paymentSettings = await getThemePaymentSettings();
  const paymentMethodsEnabled = listEnabledThemePaymentMethods(paymentSettings).length > 0;

  let payment: { method: string; transactionId: string } | undefined;
  if (price > 0 && paymentMethodsEnabled) {
    const parsed = parsePaymentPayload(payload);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error, code: "PAYMENT_REQUIRED" }, { status: 400 });
    }
    payment = parsed.payment;
  }

  if (rawPhone) {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { settings: true },
    });
    const existingSettings =
      tenant?.settings && typeof tenant.settings === "object" && !Array.isArray(tenant.settings)
        ? (tenant.settings as Record<string, unknown>)
        : {};
    await prisma.tenant.update({
      where: { id: tenantId },
      data: {
        settings: {
          ...existingSettings,
          contactPhone: rawPhone,
        },
      },
    });
  }

  if (isRenew) {
    const owned = await tenantOwnsTemplate(tenantId, templateId);
    if (!owned) {
      return NextResponse.json({ error: "Theme not owned", code: "NOT_OWNED" }, { status: 400 });
    }
    const renewed = await renewTemplateEntitlement(tenantId, templateId, productPlan, payment);
    return NextResponse.json({
      templateId,
      tenantId,
      renewed: true,
      productPlan: renewed.productPlan,
      purchasedAt: renewed.purchasedAt.toISOString(),
      expiresAt: renewed.expiresAt.toISOString(),
      expired: false,
    });
  }

  const { created, upgraded, productPlan: savedPlan } = await grantTemplateEntitlement(
    tenantId,
    templateId,
    productPlan,
    payment,
  );

  const entitlement = await getTenantTemplateEntitlement(tenantId, templateId);

  return NextResponse.json({
    templateId,
    tenantId,
    created,
    alreadyOwned: !created,
    upgraded,
    productPlan: savedPlan,
    purchasedAt: entitlement?.purchasedAt.toISOString() ?? null,
    expiresAt: entitlement?.expiresAt.toISOString() ?? null,
    expired: entitlement?.expired ?? false,
  });
}

/**
 * GET /api/templates/[id]/purchase
 * Returns whether the current tenant owns this template.
 */
export async function GET(_request: Request, context: Ctx) {
  const session = await getServerSession(authOptions);
  const tenantId = session?.user?.tenantId ?? null;
  if (!tenantId) {
    return NextResponse.json({
      owned: false,
      authenticated: false,
      productPlan: null,
      expired: false,
    });
  }

  const { id: templateId } = await context.params;
  const template = getTemplateById(templateId);
  if (!template) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }

  const entitlement = await getTenantTemplateEntitlement(tenantId, templateId);

  return NextResponse.json({
    owned: Boolean(entitlement),
    authenticated: true,
    templateId,
    productPlan: entitlement?.productPlan ?? null,
    purchasedAt: entitlement?.purchasedAt.toISOString() ?? null,
    expiresAt: entitlement?.expiresAt.toISOString() ?? null,
    expired: entitlement?.expired ?? false,
  });
}
