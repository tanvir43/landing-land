import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { upsellProductSelect } from "@/lib/product-upsell-admin";
import { serializePublicUpsellOffer } from "@/lib/product-upsell-public";
import { resolveTenantId } from "@/lib/tenant";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ productId: string }> };

/**
 * Public upsell offers for checkout (no auth).
 * GET /api/public/upsells/[productId]
 */
export async function GET(request: Request, context: Ctx) {
  const tenantId = await resolveTenantId(request);
  if (!tenantId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { productId } = await context.params;

  const mainProduct = await prisma.product.findFirst({
    where: { id: productId, tenantId },
    select: { id: true },
  });
  if (!mainProduct) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const rules = await prisma.productUpsell.findMany({
    where: {
      tenantId,
      mainProductId: productId,
      isActive: true,
      upsellProduct: {
        isActive: true,
        stock: { gt: 0 },
      },
    },
    include: { upsellProduct: { select: upsellProductSelect } },
    orderBy: [{ priority: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json(
    rules.map((rule) => serializePublicUpsellOffer(rule, rule.upsellProduct)),
  );
}
