import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string; userId: string }> };

/**
 * Platform super-admin: designate one tenant user as tenant_super_admin.
 * Demotes any other tenant_super_admin on that tenant to tenant_admin.
 */
export async function POST(_request: Request, context: Ctx) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  const { id: tenantId, userId } = await context.params;

  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId }, select: { id: true } });
  if (!tenant) {
    return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
  }

  const target = await prisma.adminUser.findUnique({
    where: { id: userId },
    select: { id: true, tenantId: true, role: true, email: true, name: true },
  });
  if (!target || target.tenantId !== tenantId) {
    return NextResponse.json({ error: "Admin not found" }, { status: 404 });
  }
  if (target.role === "super_admin") {
    return NextResponse.json({ error: "Cannot assign platform super admin" }, { status: 403 });
  }

  try {
    await prisma.$transaction([
      prisma.adminUser.updateMany({
        where: { tenantId, role: "tenant_super_admin" },
        data: { role: "tenant_admin" },
      }),
      prisma.adminUser.update({
        where: { id: userId },
        data: { role: "tenant_super_admin" },
      }),
    ]);

    const updated = await prisma.adminUser.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, role: true, updatedAt: true },
    });

    return NextResponse.json({
      id: updated!.id,
      email: updated!.email,
      name: updated!.name,
      role: updated!.role,
      updatedAt: updated!.updatedAt.toISOString(),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to assign tenant super admin" }, { status: 500 });
  }
}
