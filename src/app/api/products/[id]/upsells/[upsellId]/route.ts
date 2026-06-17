import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import {
  parseUpdateUpsellBody,
  serializeProductUpsell,
  upsellProductSelect,
  validateUpsellDiscountPair,
} from "@/lib/product-upsell-admin";
import { decimalToNumber } from "@/lib/types";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string; upsellId: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  const { id: mainProductId, upsellId } = await context.params;

  const existing = await prisma.productUpsell.findFirst({
    where: { id: upsellId, tenantId, mainProductId },
    include: { upsellProduct: { select: upsellProductSelect } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Upsell rule not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = parseUpdateUpsellBody(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const input = parsed.data;

  const nextUpsellProductId = input.upsellProductId ?? existing.upsellProductId;
  if (nextUpsellProductId === mainProductId) {
    return NextResponse.json({ error: "A product cannot upsell itself" }, { status: 400 });
  }

  if (input.upsellProductId && input.upsellProductId !== existing.upsellProductId) {
    const product = await prisma.product.findFirst({
      where: { id: input.upsellProductId, tenantId },
      select: { id: true },
    });
    if (!product) {
      return NextResponse.json({ error: "Upsell product not found in this tenant" }, { status: 400 });
    }

    const duplicate = await prisma.productUpsell.findFirst({
      where: {
        tenantId,
        mainProductId,
        upsellProductId: input.upsellProductId,
        NOT: { id: upsellId },
      },
      select: { id: true },
    });
    if (duplicate) {
      return NextResponse.json(
        { error: "This upsell product is already attached to the main product" },
        { status: 409 },
      );
    }
  }

  const nextDiscountType = input.discountType ?? existing.discountType;
  const nextDiscountValue =
    input.discountValue !== undefined
      ? input.discountValue
      : existing.discountValue != null
        ? decimalToNumber(existing.discountValue)
        : null;

  const discountErr = validateUpsellDiscountPair(nextDiscountType, nextDiscountValue);
  if (discountErr) {
    return NextResponse.json({ error: discountErr }, { status: 400 });
  }

  try {
    const rule = await prisma.productUpsell.update({
      where: { id: upsellId },
      data: {
        ...(input.upsellProductId != null ? { upsellProductId: input.upsellProductId } : {}),
        ...(input.benefitBn != null ? { benefitBn: input.benefitBn } : {}),
        ...(input.benefitEn !== undefined ? { benefitEn: input.benefitEn } : {}),
        ...(input.priority != null ? { priority: input.priority } : {}),
        ...(input.discountType != null ? { discountType: input.discountType } : {}),
        ...(input.discountValue !== undefined || input.discountType != null
          ? { discountValue: nextDiscountType === "none" ? null : nextDiscountValue }
          : {}),
        ...(input.displayType != null ? { displayType: input.displayType } : {}),
        ...(input.defaultSelected !== undefined
          ? { defaultSelected: input.defaultSelected }
          : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
      include: { upsellProduct: { select: upsellProductSelect } },
    });

    return NextResponse.json(serializeProductUpsell(rule, rule.upsellProduct));
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json(
        { error: "This upsell product is already attached to the main product" },
        { status: 409 },
      );
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to update upsell rule" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  const { id: mainProductId, upsellId } = await context.params;

  const existing = await prisma.productUpsell.findFirst({
    where: { id: upsellId, tenantId, mainProductId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Upsell rule not found" }, { status: 404 });
  }

  try {
    await prisma.productUpsell.delete({ where: { id: upsellId } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete upsell rule" }, { status: 500 });
  }
}
