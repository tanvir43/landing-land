import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import { serializeOrder } from "@/lib/serialize";

const STATUSES = new Set(["pending", "confirmed", "shipped", "delivered", "cancelled"]);

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;
  const { id } = await context.params;

  const order = await prisma.order.findFirst({ where: { id, tenantId } });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(serializeOrder(order));
}

export async function PATCH(request: Request, context: Ctx) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;
  const { id } = await context.params;

  try {
    const body = await request.json();
    const { status } = body;
    if (typeof status !== "string" || !STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const existing = await prisma.order.findFirst({ where: { id, tenantId } });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status },
    });
    return NextResponse.json(serializeOrder(order));
  } catch {
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
