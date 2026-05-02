import { NextResponse } from "next/server";

import { LeadStatus, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireTenantScopedAdmin, tenantMayDelete } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

const VALID_STATUSES = new Set<string>(Object.values(LeadStatus));

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object" },
      { status: 400 },
    );
  }

  const statusRaw = (body as Record<string, unknown>).status;
  if (typeof statusRaw !== "string" || !VALID_STATUSES.has(statusRaw)) {
    return NextResponse.json(
      {
        error:
          "Invalid status. Must be one of: NEW, CONTACTED, INTERESTED, WON, LOST",
      },
      { status: 400 },
    );
  }

  const status = statusRaw as LeadStatus;

  try {
    const result = await prisma.lead.updateMany({
      where: { id, tenantId },
      data: { status },
    });
    if (result.count === 0) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const lead = await prisma.lead.findUnique({ where: { id } });
    return NextResponse.json(lead);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  const { tenantId, role, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;
  if (!tenantMayDelete(role)) {
    return NextResponse.json(
      { error: "Only the tenant super admin or platform admin can delete" },
      { status: 403 },
    );
  }

  const { id } = await context.params;

  try {
    const result = await prisma.lead.deleteMany({ where: { id, tenantId } });
    if (result.count === 0) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete lead" }, { status: 500 });
  }
}
