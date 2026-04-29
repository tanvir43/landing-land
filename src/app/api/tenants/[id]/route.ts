import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/api-helpers";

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

    const tenant = await prisma.tenant.update({ where: { id }, data });
    return NextResponse.json({ id: tenant.id, slug: tenant.slug });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to update tenant" }, { status: 500 });
  }
}
