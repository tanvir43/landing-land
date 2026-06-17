import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin, resolveTenantScope } from "@/lib/api-helpers";
import { mergeTenantBrandingPatch } from "@/lib/tenant-branding";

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

  let body: { branding?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const branding = body.branding;
  if (!branding || typeof branding !== "object" || Array.isArray(branding)) {
    return NextResponse.json({ error: "branding must be an object" }, { status: 400 });
  }

  const patch = branding as Record<string, unknown>;

  try {
    const existing = await prisma.tenant.findUnique({
      where: { id },
      select: { branding: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const merged = mergeTenantBrandingPatch(existing.branding, patch);

    const tenant = await prisma.tenant.update({
      where: { id },
      data: { branding: merged as Prisma.InputJsonValue },
    });
    return NextResponse.json({ id: tenant.id, branding: tenant.branding });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to update branding" }, { status: 500 });
  }
}
