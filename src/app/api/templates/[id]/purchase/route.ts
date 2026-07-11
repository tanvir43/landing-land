import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth-options";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import { getTemplateById } from "@/lib/landing-templates";
import { grantTemplateEntitlement } from "@/lib/template-entitlements";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/**
 * POST /api/templates/[id]/purchase
 * Stub purchase — grants per-template entitlement for the active tenant.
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

  if ((body as { confirmed?: unknown }).confirmed !== true) {
    return NextResponse.json(
      { error: "Purchase must be explicitly confirmed", code: "CONFIRMATION_REQUIRED" },
      { status: 400 },
    );
  }

  const { created } = await grantTemplateEntitlement(tenantId, templateId);

  return NextResponse.json({
    templateId,
    tenantId,
    created,
    alreadyOwned: !created,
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
    return NextResponse.json({ owned: false, authenticated: false });
  }

  const { id: templateId } = await context.params;
  const template = getTemplateById(templateId);
  if (!template) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }

  const { tenantOwnsTemplate } = await import("@/lib/template-entitlements");
  const owned = await tenantOwnsTemplate(tenantId, templateId);

  return NextResponse.json({ owned, authenticated: true, templateId });
}
