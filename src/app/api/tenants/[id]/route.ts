import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/api-helpers";
import {
  isTenantDomainError,
  upsertLegacyTenantCustomDomain,
  clearLegacyTenantCustomDomain,
} from "@/server/tenant-domains";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  const { id } = await context.params;

  try {
    const body = await request.json();
    const data: Prisma.TenantUpdateInput = {};

    if (typeof body.name === "string" && body.name.trim()) {
      data.name = body.name.trim();
    }
    if (typeof body.plan === "string" && body.plan.trim()) {
      data.plan = body.plan.trim();
    }
    if (typeof body.isActive === "boolean") {
      data.isActive = body.isActive;
    }
    if (body.branding && typeof body.branding === "object" && !Array.isArray(body.branding)) {
      data.branding = body.branding as Prisma.InputJsonValue;
    }

    let customDomainResult: string | null | undefined;
    if ("customDomain" in body) {
      const raw = body.customDomain;
      if (raw === null || raw === "") {
        await clearLegacyTenantCustomDomain(id);
        customDomainResult = null;
      } else if (typeof raw === "string") {
        const result = await upsertLegacyTenantCustomDomain({ tenantId: id, hostname: raw });
        customDomainResult = result.customDomain;
      } else {
        return NextResponse.json({ error: "customDomain must be a string or null" }, { status: 400 });
      }
    }

    const tenant =
      Object.keys(data).length > 0
        ? await prisma.tenant.update({ where: { id }, data })
        : await prisma.tenant.findUniqueOrThrow({ where: { id } });

    return NextResponse.json({
      id: tenant.id,
      slug: tenant.slug,
      customDomain: customDomainResult ?? tenant.customDomain,
    });
  } catch (e) {
    if (isTenantDomainError(e)) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json({ error: "That custom domain is already assigned to another tenant" }, { status: 409 });
    }
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to update tenant" }, { status: 500 });
  }
}
