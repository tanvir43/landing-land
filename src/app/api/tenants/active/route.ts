import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/api-helpers";
import { ACTIVE_TENANT_COOKIE } from "@/lib/active-tenant";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  let body: { tenantId?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const tenantId = typeof body.tenantId === "string" ? body.tenantId.trim() : "";
  if (!tenantId) {
    return NextResponse.json({ error: "tenantId required" }, { status: 400 });
  }

  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) {
    return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
  }
  if (tenant.deletedAt) {
    return NextResponse.json({ error: "Tenant has been removed" }, { status: 410 });
  }

  const res = NextResponse.json({ ok: true, tenantId: tenant.id, slug: tenant.slug });
  res.cookies.set(ACTIVE_TENANT_COOKIE, tenant.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 12,
  });
  return res;
}

export async function DELETE() {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ACTIVE_TENANT_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });
  return res;
}
