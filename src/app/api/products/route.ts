import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import { authOptions } from "@/lib/auth-options";
import { resolveTenantId } from "@/lib/tenant";
import { serializeProduct } from "@/lib/serialize";
import { parseVariants } from "@/lib/types";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.id) {
    const url = new URL(request.url);
    const scopedTenantId = url.searchParams.get("scopedTenantId");
    // Admin view: scope to the session's resolved tenant (or explicit fallback).
    const { tenantId, response } = await requireTenantScopedAdmin({
      explicitTenantId: scopedTenantId,
    });
    if (!tenantId) return response!;
    const products = await prisma.product.findMany({
      where: { tenantId },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(products.map(serializeProduct));
  }

  // Public storefront view: tenant resolved from the request host.
  const tenantId = await resolveTenantId(request);
  if (!tenantId) {
    return NextResponse.json([]);
  }
  const products = await prisma.product.findMany({
    where: { isActive: true, tenantId },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json(products.map(serializeProduct));
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const scopedTenantId =
    typeof body.scopedTenantId === "string" ? body.scopedTenantId.trim() : null;
  const { tenantId, response } = await requireTenantScopedAdmin({
    explicitTenantId: scopedTenantId,
  });
  if (!tenantId) return response!;

  try {
    const {
      name,
      nameEn,
      description,
      images,
      price,
      discountPrice,
      variants,
      category,
      isActive,
      displayOrder,
      stock,
    } = body;

    if (!name || !nameEn || typeof price !== "number") {
      return NextResponse.json(
        { error: "name, nameEn, and price are required" },
        { status: 400 },
      );
    }

    const variantList = Array.isArray(variants) ? variants : [];
    const product = await prisma.product.create({
      data: {
        tenantId,
        name: String(name),
        nameEn: String(nameEn),
        description: String(description ?? ""),
        images: Array.isArray(images) ? images.map(String) : [],
        price,
        discountPrice:
          discountPrice != null && discountPrice !== ""
            ? Number(discountPrice)
            : null,
        variants: parseVariants(variantList).length
          ? parseVariants(variantList)
          : variantList,
        category: String(category ?? ""),
        isActive: Boolean(isActive ?? true),
        displayOrder: Number(displayOrder ?? 0),
        stock: Number(stock ?? 0),
      },
    });
    return NextResponse.json(serializeProduct(product), { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
