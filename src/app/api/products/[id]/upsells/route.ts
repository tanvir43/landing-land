import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import {
  MAX_UPSELL_RULES_PER_PRODUCT,
  parseCreateUpsellBody,
  serializeProductUpsell,
  upsellProductSelect,
} from "@/lib/product-upsell-admin";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  const { id: mainProductId } = await context.params;

  const mainProduct = await prisma.product.findFirst({
    where: { id: mainProductId, tenantId },
    select: { id: true },
  });
  if (!mainProduct) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const rules = await prisma.productUpsell.findMany({
    where: { tenantId, mainProductId },
    include: { upsellProduct: { select: upsellProductSelect } },
    orderBy: [{ priority: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json(
    rules.map((rule) => serializeProductUpsell(rule, rule.upsellProduct)),
  );
}

export async function POST(request: Request, context: Ctx) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  const { id: mainProductId } = await context.params;

  const mainProduct = await prisma.product.findFirst({
    where: { id: mainProductId, tenantId },
    select: { id: true },
  });
  if (!mainProduct) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = parseCreateUpsellBody(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const input = parsed.data;

  if (input.upsellProductId === mainProductId) {
    return NextResponse.json({ error: "A product cannot upsell itself" }, { status: 400 });
  }

  const upsellProduct = await prisma.product.findFirst({
    where: { id: input.upsellProductId, tenantId },
    select: upsellProductSelect,
  });
  if (!upsellProduct) {
    return NextResponse.json({ error: "Upsell product not found in this tenant" }, { status: 400 });
  }

  const existingCount = await prisma.productUpsell.count({
    where: { tenantId, mainProductId },
  });
  if (existingCount >= MAX_UPSELL_RULES_PER_PRODUCT) {
    return NextResponse.json(
      { error: `Maximum ${MAX_UPSELL_RULES_PER_PRODUCT} upsell rules per product` },
      { status: 400 },
    );
  }

  const duplicate = await prisma.productUpsell.findFirst({
    where: {
      tenantId,
      mainProductId,
      upsellProductId: input.upsellProductId,
    },
    select: { id: true },
  });
  if (duplicate) {
    return NextResponse.json(
      { error: "This upsell product is already attached to the main product" },
      { status: 409 },
    );
  }

  try {
    const rule = await prisma.productUpsell.create({
      data: {
        tenantId,
        mainProductId,
        upsellProductId: input.upsellProductId,
        benefitBn: input.benefitBn,
        benefitEn: input.benefitEn,
        priority: input.priority,
        discountType: input.discountType,
        discountValue: input.discountValue,
        displayType: input.displayType,
        defaultSelected: input.defaultSelected,
        isActive: input.isActive,
      },
      include: { upsellProduct: { select: upsellProductSelect } },
    });

    return NextResponse.json(
      serializeProductUpsell(rule, rule.upsellProduct),
      { status: 201 },
    );
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json(
        { error: "This upsell product is already attached to the main product" },
        { status: 409 },
      );
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to create upsell rule" }, { status: 500 });
  }
}
