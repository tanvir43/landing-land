import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

import { tenantMayDelete } from "@/lib/api-helpers";
import { deleteTenantImageById } from "@/server/images/image-delete.service";
import { ImageHttpError } from "@/server/images/image-http-error";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(request: NextRequest, context: RouteContext) {
  const secret = process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "NEXTAUTH_SECRET is not configured" }, { status: 500 });
  }

  const token = await getToken({ req: request, secret });
  const userId =
    (token && (typeof token.id === "string" ? token.id : null)) ??
    (token && typeof token.sub === "string" ? token.sub : null);
  if (!token || !userId) {
    return NextResponse.json(
      { error: "Unauthorized — আবার লগইন করে চেষ্টা করুন" },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  const role = (token.role as string) ?? "tenant_admin";
  const tenantId = (token.tenantId as string | null | undefined) ?? null;

  if (!tenantMayDelete(role)) {
    return NextResponse.json(
      { error: "Only the tenant super admin or platform admin can delete images" },
      { status: 403 },
    );
  }

  try {
    await deleteTenantImageById(id, { tenantId, role });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof ImageHttpError) {
      return NextResponse.json(
        { error: e.message, code: e.code },
        { status: e.status },
      );
    }
    console.error(e);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
