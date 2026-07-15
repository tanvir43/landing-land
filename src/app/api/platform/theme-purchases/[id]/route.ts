import { NextResponse } from "next/server";

import { requireSuperAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { updateTenantTemplateEntitlement } from "@/lib/template-entitlements";
import { isProductPlan } from "@/lib/template-video-upload-access";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  const { id } = await context.params;
  if (!id?.trim()) {
    return NextResponse.json({ error: "Missing entitlement id" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const payload = body as {
    isActive?: unknown;
    purchasedAt?: unknown;
    productPlan?: unknown;
  };

  const updates: {
    isActive?: boolean;
    purchasedAt?: Date;
    productPlan?: "regular" | "standard" | "premium" | null;
  } = {};

  if ("isActive" in payload) {
    if (typeof payload.isActive !== "boolean") {
      return NextResponse.json({ error: "isActive must be a boolean" }, { status: 400 });
    }
    updates.isActive = payload.isActive;
  }

  if ("purchasedAt" in payload) {
    if (typeof payload.purchasedAt !== "string" || !payload.purchasedAt.trim()) {
      return NextResponse.json({ error: "purchasedAt must be an ISO date string" }, { status: 400 });
    }
    const purchasedAt = new Date(payload.purchasedAt);
    if (Number.isNaN(purchasedAt.getTime())) {
      return NextResponse.json({ error: "purchasedAt is not a valid date" }, { status: 400 });
    }
    updates.purchasedAt = purchasedAt;
  }

  if ("productPlan" in payload) {
    if (payload.productPlan === null) {
      updates.productPlan = null;
    } else if (typeof payload.productPlan === "string" && isProductPlan(payload.productPlan)) {
      updates.productPlan = payload.productPlan;
    } else {
      return NextResponse.json(
        { error: "productPlan must be regular, standard, premium, or null" },
        { status: 400 },
      );
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "Provide at least one of isActive, purchasedAt, or productPlan" },
      { status: 400 },
    );
  }

  const existing = await prisma.tenantTemplateEntitlement.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Purchase not found" }, { status: 404 });
  }

  try {
    const updated = await updateTenantTemplateEntitlement(id, updates);
    return NextResponse.json({
      ok: true,
      id,
      isActive: updated.isActive,
      purchasedAt: updated.purchasedAt.toISOString(),
      expiresAt: updated.expiresAt.toISOString(),
      expired: updated.expired,
      productPlan: updated.productPlan,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update purchase" }, { status: 500 });
  }
}
