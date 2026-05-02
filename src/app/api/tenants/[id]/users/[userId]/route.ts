import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/api-helpers";
import { encryptPassword } from "@/lib/password-vault";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string; userId: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  const { id, userId } = await context.params;

  try {
    const body = await request.json();
    const data: Prisma.AdminUserUpdateInput = {};

    if (typeof body.name === "string" && body.name.trim()) {
      data.name = body.name.trim();
    }
    if (typeof body.password === "string" && body.password.length > 0) {
      if (body.password.length < 8) {
        return NextResponse.json(
          { error: "Password must be at least 8 characters" },
          { status: 400 },
        );
      }
      data.password = await bcrypt.hash(body.password, 12);
      try {
        data.passwordEnc = encryptPassword(body.password);
      } catch (err) {
        console.error(err);
        return NextResponse.json(
          { error: "Password vault not configured. Set ADMIN_PASSWORD_ENC_KEY in .env." },
          { status: 500 },
        );
      }
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "No changes supplied" }, { status: 400 });
    }

    const existing = await prisma.adminUser.findUnique({
      where: { id: userId },
      select: { id: true, tenantId: true, role: true },
    });
    if (!existing || existing.tenantId !== id) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }
    if (existing.role === "super_admin") {
      return NextResponse.json(
        { error: "Cannot modify a super admin from tenant scope" },
        { status: 403 },
      );
    }

    const updated = await prisma.adminUser.update({
      where: { id: userId },
      data,
      select: { id: true, email: true, name: true, role: true, updatedAt: true },
    });

    return NextResponse.json({
      id: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
      updatedAt: updated.updatedAt.toISOString(),
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to update admin" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  const { id, userId } = await context.params;

  try {
    const existing = await prisma.adminUser.findUnique({
      where: { id: userId },
      select: { id: true, tenantId: true, role: true },
    });
    if (!existing || existing.tenantId !== id) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }
    if (existing.role === "super_admin") {
      return NextResponse.json(
        { error: "Cannot delete a super admin from tenant scope" },
        { status: 403 },
      );
    }

    await prisma.$transaction(async (tx) => {
      if (existing.role === "tenant_super_admin") {
        await tx.adminUser.delete({ where: { id: userId } });
        const successor = await tx.adminUser.findFirst({
          where: { tenantId: id, role: "tenant_admin" },
          orderBy: { createdAt: "asc" },
          select: { id: true },
        });
        if (successor) {
          await tx.adminUser.update({
            where: { id: successor.id },
            data: { role: "tenant_super_admin" },
          });
        }
      } else {
        await tx.adminUser.delete({ where: { id: userId } });
      }
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to delete admin" }, { status: 500 });
  }
}
