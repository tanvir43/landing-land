import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin, resolveTenantScope } from "@/lib/api-helpers";
import {
  parseTenantTrackingSettings,
  readTenantTrackingJson,
  serializeTenantTrackingSettingsPatch,
  trimMetaPixelIdInput,
  trimGa4MeasurementIdInput,
} from "@/lib/tenant-tracking-settings";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const { session, response } = await requireAdmin();
  if (!session) return response;

  const { id } = await context.params;

  const role = session.user.role;
  if (role === "tenant_admin" || role === "tenant_super_admin") {
    const scope = resolveTenantScope(session);
    if (!scope.ok || scope.scope.mode !== "tenant" || scope.scope.tenantId !== id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  } else if (role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: {
    metaPixelEnabled?: unknown;
    defaultMetaPixelId?: unknown;
    metaConversionsApiEnabled?: unknown;
    metaConversionsAccessToken?: unknown;
    clearMetaConversionsAccessToken?: unknown;
    googleAnalyticsMeasurementId?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const metaPixelEnabled = body.metaPixelEnabled === true;
  const defaultMetaPixelId =
    typeof body.defaultMetaPixelId === "string" ? body.defaultMetaPixelId.trim() : "";

  const metaConversionsApiEnabled =
    typeof body.metaConversionsApiEnabled === "boolean" ? body.metaConversionsApiEnabled : true;

  const googleAnalyticsMeasurementId =
    typeof body.googleAnalyticsMeasurementId === "string"
      ? body.googleAnalyticsMeasurementId.trim()
      : undefined;

  if (defaultMetaPixelId && !trimMetaPixelIdInput(defaultMetaPixelId)) {
    return NextResponse.json(
      { error: "defaultMetaPixelId must be a numeric Meta Pixel id (5–20 digits)" },
      { status: 400 },
    );
  }

  if (
    googleAnalyticsMeasurementId &&
    !trimGa4MeasurementIdInput(googleAnalyticsMeasurementId)
  ) {
    return NextResponse.json(
      {
        error:
          "googleAnalyticsMeasurementId must be a GA4 Measurement ID (e.g. G-ABC123XYZ)",
      },
      { status: 400 },
    );
  }

  const nextSlice = serializeTenantTrackingSettingsPatch({
    metaPixelEnabled,
    defaultMetaPixelId,
    metaConversionsApiEnabled,
    googleAnalyticsMeasurementId,
  });

  try {
    const tenant = await prisma.tenant.findUnique({ where: { id }, select: { trackingSettings: true } });
    if (!tenant) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const prev = readTenantTrackingJson(tenant.trackingSettings);
    const merged = { ...prev, ...nextSlice } as Record<string, unknown>;
    if (!googleAnalyticsMeasurementId) {
      delete merged.googleAnalyticsMeasurementId;
    }
    if (body.clearMetaConversionsAccessToken === true) {
      delete merged.metaConversionsAccessToken;
    } else if (typeof body.metaConversionsAccessToken === "string") {
      const t = body.metaConversionsAccessToken.trim();
      if (t.length >= 20) merged.metaConversionsAccessToken = t;
    }
    const updated = await prisma.tenant.update({
      where: { id },
      data: { trackingSettings: merged as Prisma.InputJsonValue },
    });
    return NextResponse.json({
      id: updated.id,
      trackingSettings: parseTenantTrackingSettings(updated.trackingSettings),
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to update tracking settings" }, { status: 500 });
  }
}
